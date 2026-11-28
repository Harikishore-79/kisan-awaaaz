
from flask import Flask, request, send_file, jsonify, send_from_directory
import edge_tts
import asyncio
import io

app = Flask(__name__)

app = Flask(__name__)

@app.route("/")
def home():
    return send_from_directory(".", "index.html")

@app.route("/style.css")
def stylesheet():
    return send_from_directory(".", "style.css")

@app.route("/script.js")
def javascript():
    return send_from_directory(".", "script.js")

@app.after_request
def add_cors_headers(response):
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type"
    response.headers["Access-Control-Allow-Methods"] = "POST, OPTIONS"
    return response

@app.route("/telugu-voice", methods=["POST"])
def telugu_voice():
    data = request.get_json()
    text = data.get("text", "")

    if not text:
        return jsonify({"error": "No text provided"}), 400

    async def generate_audio():
        audio = io.BytesIO()

        communicate = edge_tts.Communicate(
            text,
            "te-IN-ShrutiNeural"
        )

        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                audio.write(chunk["data"])

        audio.seek(0)
        return audio

    try:
        audio = asyncio.run(generate_audio())

        return send_file(
            audio,
            mimetype="audio/mpeg",
            download_name="telugu-response.mp3"
        )

    except Exception as error:
        return jsonify({"error": str(error)}), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
