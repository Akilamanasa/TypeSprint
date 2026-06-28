(function () {
    function createTypingTest({ elements, getElapsed, onStart, onComplete, playKeySound }) {
        let targetText = "";
        let currentDifficulty = "medium";
        let previousIndex = -1;
        let completed = false;
        let latestStats = window.TypeSprint.Statistics.calculate("", "", 0);

        function getParagraphPool() {
            return window.paragraphSets ? window.paragraphSets[currentDifficulty] : window.paragraphs;
        }

        function chooseParagraph() {
            const pool = getParagraphPool();
            let nextIndex;

            do {
                nextIndex = Math.floor(Math.random() * pool.length);
            } while (pool.length > 1 && nextIndex === previousIndex);

            previousIndex = nextIndex;
            return pool[nextIndex];
        }

        function renderParagraph(text) {
            elements.paragraph.innerHTML = "";

            text.split("").forEach((character) => {
                const span = document.createElement("span");
                span.textContent = character;
                elements.paragraph.appendChild(span);
            });

            const first = elements.paragraph.querySelector("span");
            if (first) {
                first.classList.add("active");
            }
        }

        function updateDisplay(stats) {
            elements.wpm.textContent = stats.wpm;
            elements.accuracy.textContent = `${stats.accuracy}%`;
            elements.mistakes.textContent = stats.mistakes;
            elements.charactersTyped.textContent = stats.charactersTyped;
            elements.correctCharacters.textContent = stats.correctCharacters;
            elements.incorrectCharacters.textContent = stats.incorrectCharacters;
            elements.wordsTyped.textContent = stats.wordsTyped;
            elements.elapsedTime.textContent = `${stats.elapsedSeconds}s`;
            elements.progressText.textContent = `${stats.progress}%`;
            elements.progressBar.style.width = `${stats.progress}%`;
        }

        function resetStats() {
            latestStats = window.TypeSprint.Statistics.calculate("", targetText, 0);
            updateDisplay(latestStats);
        }

        function load({ difficulty }) {
            currentDifficulty = difficulty;
            completed = false;
            targetText = chooseParagraph();
            renderParagraph(targetText);
            elements.input.value = "";
            elements.input.disabled = false;
            resetStats();
            requestAnimationFrame(() => elements.input.focus());
        }

        function setDisabled(disabled) {
            elements.input.disabled = disabled;
        }

        function getLatestResult() {
            return latestStats;
        }

        function getTypedText() {
            return elements.input.value;
        }

        function getTargetText() {
            return targetText;
        }

        function refreshStats(elapsedSeconds) {
            latestStats = window.TypeSprint.Statistics.calculate(elements.input.value, targetText, elapsedSeconds);
            updateDisplay(latestStats);
        }

        function handleInput() {
            if (completed) {
                return;
            }

            onStart();
            playKeySound();

            const typed = elements.input.value;
            const characters = elements.paragraph.querySelectorAll("span");

            characters.forEach((character, index) => {
                character.classList.remove("correct", "wrong", "active");

                if (typed[index] == null) {
                    return;
                }

                if (typed[index] === character.textContent) {
                    character.classList.add("correct");
                } else {
                    character.classList.add("wrong");
                }
            });

            if (typed.length < characters.length) {
                characters[typed.length].classList.add("active");
            }

            latestStats = window.TypeSprint.Statistics.calculate(typed, targetText, getElapsed());
            updateDisplay(latestStats);

            if (typed.length >= targetText.length) {
                completed = true;
                elements.input.disabled = true;
                onComplete({ reason: "completed", result: latestStats });
            }
        }

        elements.input.addEventListener("input", handleInput);

        return {
            load,
            setDisabled,
            getLatestResult,
            getTypedText,
            getTargetText,
            refreshStats
        };
    }

    window.TypeSprint = window.TypeSprint || {};
    window.TypeSprint.Typing = {
        createTypingTest
    };
})();
