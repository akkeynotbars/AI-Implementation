import spacy
from spacy.training.example import Example
from pathlib import Path

# =========================
# 1. DATA LATIH (OFFSET BENAR)
# =========================
TRAIN_DATA = [
    (
        "Lionel Messi scored a goal for Argentina",
        {"entities": [(0, 13, "PLAYER"), (31, 40, "TEAM")]}
    ),
    (
        "Cristiano Ronaldo joined Al Nassr",
        {"entities": [(0, 18, "PLAYER"), (26, 34, "TEAM")]}
    ),
]

# =========================
# 2. LOAD MODEL PRETRAINED
# =========================
nlp = spacy.load("en_core_web_sm")
ner = nlp.get_pipe("ner")

# =========================
# 3. TAMBAH LABEL BARU
# =========================
ner.add_label("PLAYER")
ner.add_label("TEAM")

# =========================
# 4. TRAINING (FINE-TUNING)
# =========================
other_pipes = [p for p in nlp.pipe_names if p != "ner"]

with nlp.disable_pipes(*other_pipes):
    optimizer = nlp.resume_training()

    for epoch in range(5):
        for text, annotations in TRAIN_DATA:
            doc = nlp.make_doc(text)
            example = Example.from_dict(doc, annotations)
            nlp.update([example], sgd=optimizer)

# =========================
# 5. SIMPAN MODEL (PATH AMAN WINDOWS)
# =========================
output_dir = Path("nlp/fine_tuned_ner")
output_dir.mkdir(parents=True, exist_ok=True)

nlp.to_disk(output_dir)

print("✅ Fine-tuning selesai. Model disimpan di nlp/fine_tuned_ner")
