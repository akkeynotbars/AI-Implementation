"""
Named Entity Recognition (NER) Module
This module extracts named entities from text using spaCy
"""

import spacy
from typing import Dict, List

# Load the spaCy model
# Make sure to install: pip install spacy
# And download model: python -m spacy download en_core_web_sm
try:
    nlp = spacy.load("en_core_web_sm")
except OSError:
    print("⚠️ Warning: spaCy model not found. Installing...")
    import subprocess
    subprocess.run(["python", "-m", "spacy", "download", "en_core_web_sm"])
    nlp = spacy.load("en_core_web_sm")


def extract_entities(text: str) -> Dict[str, List[str]]:
    """
    Extract named entities from text using spaCy
    
    Args:
        text (str): Input text to extract entities from
        
    Returns:
        Dict[str, List[str]]: Dictionary with entity types as keys and lists of entities as values
        
    Example:
        >>> extract_entities("Apple Inc. was founded by Steve Jobs")
        {
            'ORG': ['Apple Inc.'],
            'PERSON': ['Steve Jobs']
        }
    """
    # Process the text with spaCy
    doc = nlp(text)
    
    # Initialize the entities dictionary
    entities = {}
    
    # Extract entities
    for ent in doc.ents:
        entity_type = ent.label_
        entity_text = ent.text.strip()
        
        # Skip empty entities
        if not entity_text:
            continue
        
        # Initialize the list for this entity type if it doesn't exist
        if entity_type not in entities:
            entities[entity_type] = []
        
        # Add entity if it's not already in the list (avoid duplicates)
        if entity_text not in entities[entity_type]:
            entities[entity_type].append(entity_text)
    
    # Debug logging
    print(f"🏷️ NER - Extracted {len(entities)} entity types:")
    for entity_type, items in entities.items():
        print(f"   - {entity_type}: {len(items)} items -> {items}")
    
    return entities


def get_entity_types() -> List[str]:
    """
    Get list of supported entity types in spaCy
    
    Returns:
        List[str]: List of entity type labels
    """
    return [
        "PERSON",      # People, including fictional
        "NORP",        # Nationalities or religious or political groups
        "FAC",         # Buildings, airports, highways, bridges, etc.
        "ORG",         # Companies, agencies, institutions, etc.
        "GPE",         # Countries, cities, states
        "LOC",         # Non-GPE locations, mountain ranges, bodies of water
        "PRODUCT",     # Objects, vehicles, foods, etc. (not services)
        "EVENT",       # Named hurricanes, battles, wars, sports events, etc.
        "WORK_OF_ART", # Titles of books, songs, etc.
        "LAW",         # Named documents made into laws
        "LANGUAGE",    # Any named language
        "DATE",        # Absolute or relative dates or periods
        "TIME",        # Times smaller than a day
        "PERCENT",     # Percentage, including "%"
        "MONEY",       # Monetary values, including unit
        "QUANTITY",    # Measurements, as of weight or distance
        "ORDINAL",     # "first", "second", etc.
        "CARDINAL"     # Numerals that do not fall under another type
    ]


def extract_entities_by_type(text: str, entity_types: List[str]) -> Dict[str, List[str]]:
    """
    Extract only specific types of entities from text
    
    Args:
        text (str): Input text
        entity_types (List[str]): List of entity types to extract (e.g., ["PERSON", "ORG"])
        
    Returns:
        Dict[str, List[str]]: Dictionary with only the specified entity types
    """
    all_entities = extract_entities(text)
    
    # Filter to only requested types
    filtered_entities = {
        entity_type: entities 
        for entity_type, entities in all_entities.items() 
        if entity_type in entity_types
    }
    
    return filtered_entities


def count_entities(text: str) -> Dict[str, int]:
    """
    Count the number of entities of each type
    
    Args:
        text (str): Input text
        
    Returns:
        Dict[str, int]: Dictionary with entity types and their counts
    """
    entities = extract_entities(text)
    return {entity_type: len(items) for entity_type, items in entities.items()}


# Example usage and testing
if __name__ == "__main__":
    # Test cases
    test_texts = [
        "Apple Inc. was founded by Steve Jobs in California. The company released the iPhone in 2007.",
        "Microsoft and Google are major competitors in the technology industry. Bill Gates founded Microsoft.",
        "The United Nations held a meeting in New York City on January 15, 2024."
    ]
    
    print("="*80)
    print("TESTING NER MODULE")
    print("="*80)
    
    for i, text in enumerate(test_texts, 1):
        print(f"\n📝 Test {i}:")
        print(f"Text: {text}")
        print(f"\nEntities:")
        entities = extract_entities(text)
        
        if not entities:
            print("  ⚠️ No entities found")
        else:
            for entity_type, items in entities.items():
                print(f"  {entity_type}:")
                for item in items:
                    print(f"    - {item}")
        
        print(f"\nCounts: {count_entities(text)}")
        print("-"*80)
