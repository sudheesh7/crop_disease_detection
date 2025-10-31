import os
from flask import Flask, render_template, request, flash, jsonify
from werkzeug.utils import secure_filename
from preprocessing import image_preprocessing
from ocr import speech_bubble_ocr
from nlp import dialogue_processing
from utils import file_utils

UPLOAD_FOLDER = "static/uploads"
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'bmp', 'webp'}
MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16MB max file size

app = Flask(__name__)
app.secret_key = "secret-key"
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = MAX_CONTENT_LENGTH

# Create necessary directories
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs("output", exist_ok=True)

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/upload", methods=["POST"])
def upload_file():
    if 'file' not in request.files:
        return jsonify({"success": False, "error": "No file part"})
    
    file = request.files['file']
    if file.filename == '':
        return jsonify({"success": False, "error": "No selected file"})
    
    if file and allowed_file(file.filename):
        try:
            filename = secure_filename(file.filename)
            filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
            file.save(filepath)
            app.config['CURRENT_IMAGE'] = filepath
            return jsonify({"success": True, "filepath": filepath})
        except Exception as e:
            return jsonify({"success": False, "error": str(e)})
    
    return jsonify({"success": False, "error": "File type not allowed"})

@app.route("/extract", methods=["POST"])
def extract_text():
    try:
        filepath = request.form.get('filepath')
        if not filepath or not os.path.exists(filepath):
            return jsonify({"success": False, "error": "No valid image found"})

        # Process the image
        orig_img, thresh_img = image_preprocessing.preprocess_image(filepath)
        bubble_boxes = image_preprocessing.find_speech_bubbles(thresh_img)
        texts = speech_bubble_ocr.ocr_speech_bubbles(orig_img, bubble_boxes)
        dialogues = dialogue_processing.segment_dialogues(texts)

        # Save results
        output_path = os.path.join("output", "dialogues.txt")
        file_utils.save_text(dialogues, output_path)

        return jsonify({
            "success": True,
            "dialogues": dialogues
        })

    except Exception as e:
        return jsonify({"success": False, "error": str(e)})

if __name__ == "__main__":
    app.run(debug=True)
 