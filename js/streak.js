(function () {
    function todayKey(date = new Date()) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
    }

    function daysBetween(fromKey, toKey) {
        const from = new Date(`${fromKey}T00:00:00`);
        const to = new Date(`${toKey}T00:00:00`);
        return Math.round((to - from) / 86400000);
    }

    function recordCompletion() {
        const today = todayKey();

        return window.TypeSprint.Storage.updateState((state) => {
            const lastDate = state.streak.lastCompletedDate;

            if (lastDate === today) {
                return;
            }

            if (!lastDate) {
                state.streak.count = 1;
            } else {
                const gap = daysBetween(lastDate, today);

                if (gap === 1) {
                    state.streak.count += 1;
                } else if (gap === 2 && state.streak.freezes > 0) {
                    state.streak.freezes -= 1;
                    state.streak.count += 1;
                } else {
                    state.streak.count = 1;
                }
            }

            state.streak.lastCompletedDate = today;
        });
    }

    window.TypeSprint = window.TypeSprint || {};
    window.TypeSprint.Streak = {
        recordCompletion
    };
})();
