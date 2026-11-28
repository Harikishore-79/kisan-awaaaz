
const micButton = document.getElementById("micButton");
const language = document.getElementById("language");
const statusText = document.getElementById("status");
const questionText = document.getElementById("question");
const answerText = document.getElementById("answer");

const SpeechRecognition =
  window.SpeechRecognition ||
  window.webkitSpeechRecognition;

const samplePrices = {
  "Anantapur": 6500,
  "Kadiri": 6400,
  "Dharmavaram": 6450
};

function speak(text) {
  const selectedLanguage = language.value;

  // Use Microsoft Telugu voice through our Python server
  if (selectedLanguage === "te-IN") {
    statusText.textContent = "Preparing Telugu voice...";

    fetch("http://127.0.0.1:5000/telugu-voice", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ text: text })
    })
      .then(response => {
        if (!response.ok) {
          throw new Error("Telugu voice generation failed");
        }
        return response.blob();
      })
      .then(audioBlob => {
        const audioUrl = URL.createObjectURL(audioBlob);
        const audio = new Audio(audioUrl);

        audio.onended = () => {
          URL.revokeObjectURL(audioUrl);
          statusText.textContent = "Response completed.";
        };

        audio.onerror = () => {
          URL.revokeObjectURL(audioUrl);
          statusText.textContent = "Could not play Telugu audio.";
        };

        audio.play().catch(error => {
          console.error(error);
          statusText.textContent = "Audio playback was blocked.";
        });
      })
      .catch(error => {
        console.error(error);
        statusText.textContent = "Telugu voice error: " + error.message;
      });

    return;
  }

  // Keep browser speech for English and Hindi
  if (!("speechSynthesis" in window)) {
    statusText.textContent = "Speech output is not supported.";
    return;
  }

  window.speechSynthesis.cancel();

  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = selectedLanguage;
  speech.rate = 0.9;
  speech.pitch = 1;

  speech.onstart = () => {
    statusText.textContent = "Speaking...";
  };

  speech.onend = () => {
    statusText.textContent = "Response completed.";
  };

  speech.onerror = (event) => {
    statusText.textContent = "Speech error: " + event.error;
    console.error(event);
  };

  window.speechSynthesis.speak(speech);
}

function getResponse(question) {
  const q = question.toLowerCase();

  const isGroundnut =
    q.includes("వేరుశనగ") ||
    q.includes("groundnut") ||
    q.includes("मूंगफली");

 
const isPrice =
    q.includes("ధర") ||
    q.includes("ఎంత") ||
    q.includes("price") ||
    q.includes("rate") ||
    q.includes("दाम") ||
    q.includes("भाव") ||
    q.includes("कीमत") ||
    q.includes("कितना") ||
    q.includes("कितनी");


  if (isGroundnut && isPrice) {
    const price = samplePrices["Anantapur"];

    if (language.value === "te-IN") {
      return `అనంతపురం మార్కెట్‌లో వేరుశనగ నమూనా ధర క్వింటాల్‌కు ${price} రూపాయలు. ఇది డెమో డేటా మాత్రమే. తాజా ధర కోసం స్థానిక మార్కెట్‌ను సంప్రదించండి.`;
    }

    if (language.value === "hi-IN") {
      return `अनंतपुर बाजार में मूंगफली का नमूना भाव प्रति क्विंटल ${price} रुपये है। यह केवल डेमो डेटा है।`;
    }

    return `The sample groundnut price in Anantapur is ${price} rupees per quintal. This is demonstration data, not a live market price.`;
  }

  if (language.value === "te-IN") {
    return "క్షమించండి. ప్రస్తుతం వేరుశనగ మార్కెట్ ధరల గురించి మాత్రమే అడగండి.";
  }

  if (language.value === "hi-IN") {
    return "क्षमा करें। कृपया मूंगफली की कीमत के बारे में पूछें।";
  }

  return "Sorry, currently you can ask me about groundnut market prices.";
}

micButton.addEventListener("click", () => {
  if (!SpeechRecognition) {
    statusText.textContent =
      "Speech recognition is not supported. Try Google Chrome.";
    return;
  }

  const recognition = new SpeechRecognition();

  recognition.lang = language.value;
  recognition.continuous = false;
  recognition.interimResults = false;

  micButton.disabled = true;
  statusText.textContent = "Listening... Speak now.";

  recognition.onresult = (event) => {
    const question = event.results[0][0].transcript;

    questionText.textContent = question;

    const answer = getResponse(question);
    answerText.textContent = answer;

    statusText.textContent = "Response generated successfully.";

    speak(answer);
  };

  recognition.onerror = (event) => {
    statusText.textContent = "Voice error: " + event.error;
  };

  recognition.onend = () => {
    micButton.disabled = false;
  };

  try {
    recognition.start();
  } catch (error) {
    statusText.textContent = "Could not start microphone. Try again.";
    micButton.disabled = false;
  }
});
