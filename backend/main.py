from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from typing import Optional
import io

# Import modules from different folders
from input.speech_to_text import speech_to_text
from nlp.pipeline import full_pipeline, detect_topic
from nlp.summarizer import summarize
from nlp.ner import extract_entities
from utils.file_reader import read_txt, read_docx, read_pdf

app = FastAPI(
    title="NLP Summarizer & NER API",
    description="API for text summarization, NER, and speech-to-text",
    version="1.0.0"
)

# CORS middleware to allow frontend connections
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "message": "NLP Summarizer & NER API is running",
        "endpoints": {
            "upload_file": "/api/upload",
            "speech_to_text": "/api/speech-to-text",
            "analyze_text": "/api/analyze",
            "full_pipeline": "/api/pipeline"
        }
    }

@app.post("/api/upload")
async def upload_file(
    file: UploadFile = File(...),
    level: str = Form("medium")
):
    """
    Upload and process a file (TXT, PDF, DOCX)
    
    Args:
        file: The uploaded file (TXT, PDF, or DOCX)
        level: Summarization level - "short", "medium", or "long"
    
    Returns:
        JSON with original text, summary, topic, and entities
    """
    try:
        # Read file content based on type
        file_extension = file.filename.split(".")[-1].lower()
        
        content = await file.read()
        file_like = io.BytesIO(content)
        
        if file_extension == "txt":
            text = read_txt(file_like)
        elif file_extension == "docx":
            text = read_docx(file_like)
        elif file_extension == "pdf":
            text = read_pdf(file_like)
        else:
            raise HTTPException(
                status_code=400,
                detail=f"Unsupported file type: {file_extension}. Please upload TXT, PDF, or DOCX."
            )
        
        if not text or not text.strip():
            raise HTTPException(status_code=400, detail="File is empty or contains no text")
        
        # Process with full pipeline
        result = full_pipeline(text, length=level)
        
        return {
            "status": "success",
            "filename": file.filename,
            "original_text": text,
            "topic": result["topic"],
            "summary": result["summary"],
            "entities": result["entities"],
            "level": level,
            "comparison": {
                "original_length": len(text),
                "summary_length": len(result["summary"]),
                "compression_ratio": f"{(len(result['summary']) / len(text) * 100):.1f}%"
            }
        }
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing file: {str(e)}")

@app.post("/api/speech-to-text")
async def transcribe_audio(
    audio: UploadFile = File(...),
    level: str = Form("medium")
):
    """
    Convert speech audio to text and process it
    
    Args:
        audio: Audio file (WAV, MP3, etc.)
        level: Summarization level - "short", "medium", or "long"
    
    Returns:
        JSON with transcribed text, summary, topic, and entities
    """
    try:
        # Read audio bytes
        audio_bytes = await audio.read()
        
        # Convert speech to text
        transcribed_text = speech_to_text(audio_bytes)
        
        if not transcribed_text or not transcribed_text.strip():
            raise HTTPException(status_code=400, detail="No speech detected in audio")
        
        # Process with full pipeline
        result = full_pipeline(transcribed_text, length=level)
        
        return {
            "status": "success",
            "filename": audio.filename,
            "transcribed_text": transcribed_text,
            "topic": result["topic"],
            "summary": result["summary"],
            "entities": result["entities"],
            "level": level,
            "comparison": {
                "original_length": len(transcribed_text),
                "summary_length": len(result["summary"]),
                "compression_ratio": f"{(len(result['summary']) / len(transcribed_text) * 100):.1f}%"
            }
        }
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing audio: {str(e)}")

@app.post("/api/analyze")
async def analyze_text(
    text: str = Form(...),
    level: str = Form("medium")
):
    """
    Analyze plain text input
    
    Args:
        text: The text to analyze
        level: Summarization level - "short", "medium", or "long"
    
    Returns:
        JSON with summary, topic, and entities
    """
    try:
        if not text or not text.strip():
            raise HTTPException(status_code=400, detail="Text cannot be empty")
        
        # Process with full pipeline
        result = full_pipeline(text, length=level)
        
        return {
            "status": "success",
            "original_text": text,
            "topic": result["topic"],
            "summary": result["summary"],
            "entities": result["entities"],
            "level": level,
            "comparison": {
                "original_length": len(text),
                "summary_length": len(result["summary"]),
                "compression_ratio": f"{(len(result['summary']) / len(text) * 100):.1f}%"
            }
        }
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error analyzing text: {str(e)}")

@app.post("/api/pipeline")
async def run_full_pipeline(
    text: str = Form(None),
    file: UploadFile = File(None),
    audio: UploadFile = File(None),
    level: str = Form("medium")
):
    """
    Unified endpoint that accepts text, file, or audio input
    
    Args:
        text: Direct text input (optional)
        file: File upload - TXT, PDF, or DOCX (optional)
        audio: Audio file for speech-to-text (optional)
        level: Summarization level - "short", "medium", or "long"
    
    Returns:
        JSON with processed results
    """
    try:
        input_text = None
        input_type = None
        
        # Determine input type and extract text
        if audio:
            audio_bytes = await audio.read()
            input_text = speech_to_text(audio_bytes)
            input_type = "audio"
        elif file:
            file_extension = file.filename.split(".")[-1].lower()
            content = await file.read()
            file_like = io.BytesIO(content)
            
            if file_extension == "txt":
                input_text = read_txt(file_like)
            elif file_extension == "docx":
                input_text = read_docx(file_like)
            elif file_extension == "pdf":
                input_text = read_pdf(file_like)
            else:
                raise HTTPException(
                    status_code=400,
                    detail=f"Unsupported file type: {file_extension}"
                )
            input_type = "file"
        elif text:
            input_text = text
            input_type = "text"
        else:
            raise HTTPException(
                status_code=400,
                detail="Please provide text, file, or audio input"
            )
        
        if not input_text or not input_text.strip():
            raise HTTPException(status_code=400, detail="Input is empty or contains no text")
        
        # Process with full pipeline
        result = full_pipeline(input_text, length=level)
        
        return {
            "status": "success",
            "input_type": input_type,
            "original_text": input_text,
            "topic": result["topic"],
            "summary": result["summary"],
            "entities": result["entities"],
            "level": level,
            "comparison": {
                "original_length": len(input_text),
                "summary_length": len(result["summary"]),
                "compression_ratio": f"{(len(result['summary']) / len(input_text) * 100):.1f}%"
            }
        }
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing input: {str(e)}")

@app.get("/api/topics")
async def get_supported_topics():
    """Get list of supported topic categories"""
    return {
        "topics": ["sports", "politics", "tech", "general"],
        "description": {
            "sports": "Match, goal, player, football, score",
            "politics": "Election, government, president, policy",
            "tech": "Technology, AI, software, computer",
            "general": "Other topics"
        }
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)