import pytesseract

pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"


def ocr_speech_bubbles(original_img, bubble_boxes):
    texts = []
    for (x, y, w, h) in bubble_boxes:
        roi = original_img[y:y+h, x:x+w]
        text = pytesseract.image_to_string(roi, lang='eng')
        if text.strip():
            texts.append(text.strip())
    return texts
