const paragraphElement = document.getElementById("paragraph");
const input = document.getElementById("typingInput");
const popup = document.getElementById("popup");

const finalWpm = document.getElementById("finalWpm");
const finalAccuracy = document.getElementById("finalAccuracy");
const finalTime = document.getElementById("finalTime");
const timeElement = document.getElementById("time");
const wpmElement = document.getElementById("wpm");
const accuracyElement = document.getElementById("accuracy");
const mistakesElement = document.getElementById("mistakes");
const restartBtn = document.getElementById("restartBtn");

let timeLeft = 60;
let timer = null;
let timerStarted = false;
let currentIndex = -1;

function loadParagraph() {

    let randomIndex;

    do {
        randomIndex = Math.floor(Math.random() * paragraphs.length);
    } while (randomIndex === currentIndex);

    currentIndex = randomIndex;

    paragraphElement.innerHTML = "";

    paragraphs[randomIndex].split("").forEach(letter => {

        const span = document.createElement("span");
        span.textContent = letter;
        paragraphElement.appendChild(span);

    });

    paragraphElement.querySelector("span").classList.add("active");

    input.value = "";
    input.disabled = false;
    input.focus();

    timeLeft = 60;
    timerStarted = false;

    clearInterval(timer);

    timeElement.textContent = "60";
    wpmElement.textContent = "0";
    accuracyElement.textContent = "100%";
    mistakesElement.textContent = "0";
}

function startTimer() {

    timer = setInterval(() => {

        timeLeft--;

        timeElement.textContent = timeLeft;

        if (timeLeft <= 0) {

            clearInterval(timer);

input.disabled = true;

finalWpm.textContent = wpmElement.textContent;

finalAccuracy.textContent =
accuracyElement.textContent;

finalTime.textContent = 60 - timeLeft;

popup.style.display = "flex";

        }

    }, 1000);

}

input.addEventListener("input", () => {

    if (!timerStarted) {

        timerStarted = true;
        startTimer();

    }

    const typed = input.value.split("");
    const characters = paragraphElement.querySelectorAll("span");

    let mistakes = 0;
    let correct = 0;

    characters.forEach((character, index) => {

        character.classList.remove("correct");
        character.classList.remove("wrong");
        character.classList.remove("active");

        if (typed[index] == null) {

            // Not typed yet

        }

        else if (typed[index] === character.innerText) {

            character.classList.add("correct");
            correct++;

        }

        else {

            character.classList.add("wrong");
            mistakes++;

        }

    });

    if (typed.length < characters.length) {

        characters[typed.length].classList.add("active");

    }

    mistakesElement.textContent = mistakes;

    let accuracy = 100;

    if (typed.length > 0) {

        accuracy = Math.round((correct / typed.length) * 100);

    }

    accuracyElement.textContent = accuracy + "%";

    const elapsedSeconds = 60 - timeLeft;

    if (elapsedSeconds > 0) {

        const wordsTyped =
            typed.join("").trim() === ""
            ? 0
            : typed.join("").trim().split(/\s+/).length;

        const wpm = Math.round(wordsTyped / (elapsedSeconds / 60));

        wpmElement.textContent = wpm;

    }

   if (typed.length === characters.length) {

    clearInterval(timer);

    input.disabled = true;

    finalWpm.textContent = wpmElement.textContent;
    finalAccuracy.textContent = accuracyElement.textContent;
    finalTime.textContent = 60 - timeLeft;

    popup.style.display = "flex";

}

});

restartBtn.addEventListener("click", () => {

    loadParagraph();

});

loadParagraph();
const startTestBtn = document.getElementById("startTestBtn");

startTestBtn.addEventListener("click", () => {

    document.querySelector(".typing-panel").scrollIntoView({

        behavior: "smooth"

    });

    setTimeout(() => {

        input.focus();

    }, 700);

});