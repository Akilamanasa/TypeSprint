(function () {
    const elements = {
        paragraph: document.getElementById("paragraph"),
        input: document.getElementById("typingInput"),
        time: document.getElementById("time"),
        wpm: document.getElementById("wpm"),
        accuracy: document.getElementById("accuracy"),
        mistakes: document.getElementById("mistakes"),
        charactersTyped: document.getElementById("charactersTyped"),
        correctCharacters: document.getElementById("correctCharacters"),
        incorrectCharacters: document.getElementById("incorrectCharacters"),
        wordsTyped: document.getElementById("wordsTyped"),
        elapsedTime: document.getElementById("elapsedTime"),
        progressText: document.getElementById("progressText"),
        progressBar: document.getElementById("progressBar"),
        streak: document.getElementById("streak"),
        freeze: document.getElementById("freeze"),
        bestWpm: document.getElementById("bestWpm"),
        bestAccuracy: document.getElementById("bestAccuracy"),
        historyTable: document.getElementById("historyTable"),
        leaderboard: document.getElementById("leaderboard"),
        achievements: document.getElementById("achievements"),
        difficultySelect: document.getElementById("difficultySelect"),
        timerSelect: document.getElementById("timerSelect"),
        restartBtn: document.getElementById("restartBtn"),
        themeToggle: document.getElementById("themeToggle"),
        soundToggle: document.getElementById("soundToggle"),
        srStatus: document.getElementById("srStatus"),
        popup: document.getElementById("popup"),
        popupRestartBtn: document.getElementById("popupRestartBtn"),
        finalWpm: document.getElementById("finalWpm"),
        finalAccuracy: document.getElementById("finalAccuracy"),
        finalTime: document.getElementById("finalTime"),
        confettiCanvas: document.getElementById("confettiCanvas")
    };

    let sessionFinished = false;
    let audioContext = null;

    const timer = window.TypeSprint.Timer.createTimer({
        onTick(remaining, elapsed) {
            elements.time.textContent = remaining;
            typing.refreshStats(elapsed);
        },
        onComplete() {
            finishSession("timeout");
        }
    });

    const popup = window.TypeSprint.Popup.createPopup(elements);

    const typing = window.TypeSprint.Typing.createTypingTest({
        elements,
        getElapsed: () => timer.getElapsed(),
        onStart: () => timer.start(),
        onComplete: ({ reason }) => finishSession(reason),
        playKeySound
    });

    function playKeySound() {
        const state = window.TypeSprint.Storage.getState();
        if (!state.preferences.soundEnabled) {
            return;
        }

        audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.type = "square";
        oscillator.frequency.value = 880;
        gain.gain.setValueAtTime(0.025, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.035);
        oscillator.connect(gain);
        gain.connect(audioContext.destination);
        oscillator.start();
        oscillator.stop(audioContext.currentTime + 0.04);
    }

    function applyTheme(theme) {
        document.documentElement.dataset.theme = theme;
        elements.themeToggle.setAttribute("aria-pressed", String(theme === "light"));
        elements.themeToggle.querySelector("span").textContent = theme === "light" ? "Light" : "Dark";
    }

    function applySoundState(enabled) {
        elements.soundToggle.setAttribute("aria-pressed", String(enabled));
        elements.soundToggle.querySelector("span").textContent = enabled ? "Sound on" : "Muted";
    }

    function renderDashboard(state) {
        elements.streak.textContent = state.streak.count;
        elements.freeze.textContent = state.streak.freezes;
        elements.bestWpm.textContent = state.personalBest.wpm;
        elements.bestAccuracy.textContent = `${state.personalBest.accuracy}%`;
        renderAchievements(state);
        renderHistory(state.history);
        renderLeaderboard(state.history);
    }

    function renderAchievements(state) {
        elements.achievements.innerHTML = "";
        window.TypeSprint.Storage.ACHIEVEMENTS.forEach((achievement) => {
            const badge = document.createElement("span");
            const unlocked = state.achievements.includes(achievement.id);
            badge.className = `badge${unlocked ? " unlocked" : ""}`;
            badge.textContent = achievement.label;
            badge.setAttribute("aria-label", `${achievement.label}: ${unlocked ? "unlocked" : "locked"}`);
            elements.achievements.appendChild(badge);
        });
    }

    function renderHistory(history) {
        elements.historyTable.innerHTML = "";

        if (!history.length) {
            const row = document.createElement("tr");
            row.innerHTML = '<td colspan="5">No typing sessions yet.</td>';
            elements.historyTable.appendChild(row);
            return;
        }

        history.slice(0, 10).forEach((entry) => {
            const row = document.createElement("tr");
            const date = new Date(entry.createdAt).toLocaleString([], {
                dateStyle: "medium",
                timeStyle: "short"
            });
            row.innerHTML = `
                <td>${date}</td>
                <td>${entry.wpm}</td>
                <td>${entry.accuracy}%</td>
                <td>${entry.mistakes}</td>
                <td>${entry.duration}s</td>
            `;
            elements.historyTable.appendChild(row);
        });
    }

    function renderLeaderboard(history) {
        elements.leaderboard.innerHTML = "";

        const leaders = history
            .slice()
            .sort((a, b) => b.wpm - a.wpm || b.accuracy - a.accuracy)
            .slice(0, 5);

        if (!leaders.length) {
            const empty = document.createElement("li");
            empty.className = "empty-state";
            empty.textContent = "Complete a test to set the first score.";
            elements.leaderboard.appendChild(empty);
            return;
        }

        leaders.forEach((entry) => {
            const item = document.createElement("li");
            item.innerHTML = `<strong>${entry.wpm} WPM</strong> · ${entry.accuracy}% · ${entry.mistakes} mistakes`;
            elements.leaderboard.appendChild(item);
        });
    }

    function unlockAchievements(result, streakCount) {
        return window.TypeSprint.Storage.updateState((state) => {
            const unlocked = new Set(state.achievements);

            if (state.history.length > 0) {
                unlocked.add("first-test");
            }
            if (result.wpm >= 25) {
                unlocked.add("25-wpm");
            }
            if (result.wpm >= 50) {
                unlocked.add("50-wpm");
            }
            if (result.wpm >= 75) {
                unlocked.add("75-wpm");
            }
            if (result.accuracy === 100) {
                unlocked.add("perfect-accuracy");
            }
            if (streakCount >= 7) {
                unlocked.add("7-day-streak");
            }
            if (streakCount >= 30) {
                unlocked.add("30-day-streak");
            }

            state.achievements = Array.from(unlocked);
        });
    }

    function buildResult(reason) {
        const elapsedSeconds = reason === "timeout" ? timer.getDuration() : Math.max(timer.getElapsed(), 1);
        const latest = window.TypeSprint.Statistics.calculate(
            typing.getTypedText(),
            typing.getTargetText(),
            elapsedSeconds
        );

        return {
            ...latest,
            elapsedSeconds,
            duration: timer.getDuration(),
            difficulty: elements.difficultySelect.value,
            reason,
            createdAt: new Date().toISOString()
        };
    }

    function finishSession(reason) {
        if (sessionFinished) {
            return;
        }

        // A session is committed exactly once so history, streaks, and achievements stay consistent.
        sessionFinished = true;
        timer.stop();
        typing.setDisabled(true);

        const result = buildResult(reason);
        window.TypeSprint.Storage.addHistory(result);
        const streakState = window.TypeSprint.Streak.recordCompletion();
        const best = window.TypeSprint.Statistics.updatePersonalBest(result);
        const achievementState = unlockAchievements(result, streakState.streak.count);
        const latestState = window.TypeSprint.Storage.getState();

        renderDashboard(latestState);
        elements.srStatus.textContent = `Test complete. ${result.wpm} words per minute with ${result.accuracy} percent accuracy.`;
        popup.show(result, reason === "completed" || best.isNewBest);

        if (best.isNewBest) {
            setTimeout(() => popup.confetti(), 350);
        }

        renderDashboard(achievementState);
    }

    function startNewTest() {
        sessionFinished = false;
        popup.hide();
        const state = window.TypeSprint.Storage.getState();

        // Preferences are read from storage on each restart so controls and saved settings stay in sync.
        timer.reset(state.preferences.duration);
        typing.load({ difficulty: state.preferences.difficulty });
        elements.srStatus.textContent = "New typing test ready.";
    }

    function bindEvents() {
        elements.restartBtn.addEventListener("click", startNewTest);
        elements.popupRestartBtn.addEventListener("click", startNewTest);

        elements.difficultySelect.addEventListener("change", () => {
            window.TypeSprint.Storage.savePreference("difficulty", elements.difficultySelect.value);
            startNewTest();
        });

        elements.timerSelect.addEventListener("change", () => {
            window.TypeSprint.Storage.savePreference("duration", Number(elements.timerSelect.value));
            startNewTest();
        });

        elements.themeToggle.addEventListener("click", () => {
            const state = window.TypeSprint.Storage.getState();
            const nextTheme = state.preferences.theme === "dark" ? "light" : "dark";
            window.TypeSprint.Storage.savePreference("theme", nextTheme);
            applyTheme(nextTheme);
        });

        elements.soundToggle.addEventListener("click", () => {
            const state = window.TypeSprint.Storage.getState();
            const enabled = !state.preferences.soundEnabled;
            window.TypeSprint.Storage.savePreference("soundEnabled", enabled);
            applySoundState(enabled);
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && elements.popup.classList.contains("show")) {
                startNewTest();
            }
        });
    }

    function init() {
        const state = window.TypeSprint.Storage.getState();
        elements.difficultySelect.value = state.preferences.difficulty;
        elements.timerSelect.value = String(state.preferences.duration);
        applyTheme(state.preferences.theme);
        applySoundState(state.preferences.soundEnabled);
        renderDashboard(state);
        bindEvents();
        startNewTest();
    }

    init();
})();
