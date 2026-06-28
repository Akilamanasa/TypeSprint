(function () {
    function countWords(text) {
        const trimmed = text.trim();
        return trimmed ? trimmed.split(/\s+/).length : 0;
    }

    function calculate(typed, target, elapsedSeconds) {
        let correctCharacters = 0;
        let incorrectCharacters = 0;

        for (let index = 0; index < typed.length; index += 1) {
            if (typed[index] === target[index]) {
                correctCharacters += 1;
            } else {
                incorrectCharacters += 1;
            }
        }

        const charactersTyped = typed.length;
        const wordsTyped = countWords(typed);
        const minutes = Math.max(elapsedSeconds / 60, 1 / 60);
        const wpm = elapsedSeconds > 0 ? Math.round(wordsTyped / minutes) : 0;
        const accuracy = charactersTyped > 0 ? Math.round((correctCharacters / charactersTyped) * 100) : 100;
        const progress = target.length > 0 ? Math.min(100, Math.round((charactersTyped / target.length) * 100)) : 0;

        return {
            wpm,
            accuracy,
            mistakes: incorrectCharacters,
            charactersTyped,
            correctCharacters,
            incorrectCharacters,
            wordsTyped,
            elapsedSeconds,
            progress
        };
    }

    function updatePersonalBest(result) {
        let isNewBest = false;

        const state = window.TypeSprint.Storage.updateState((draft) => {
            if (result.wpm > draft.personalBest.wpm) {
                draft.personalBest.wpm = result.wpm;
                isNewBest = true;
            }

            if (result.accuracy > draft.personalBest.accuracy) {
                draft.personalBest.accuracy = result.accuracy;
                isNewBest = true;
            }
        });

        return { state, isNewBest };
    }

    window.TypeSprint = window.TypeSprint || {};
    window.TypeSprint.Statistics = {
        calculate,
        updatePersonalBest
    };
})();
