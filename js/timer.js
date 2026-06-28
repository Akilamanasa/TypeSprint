(function () {
    function createTimer({ onTick, onComplete }) {
        let duration = 60;
        let remaining = 60;
        let intervalId = null;
        let running = false;

        function clear() {
            if (intervalId) {
                clearInterval(intervalId);
                intervalId = null;
            }
            running = false;
        }

        function reset(nextDuration) {
            clear();
            duration = Number(nextDuration);
            remaining = duration;
            onTick(remaining, 0, duration);
        }

        function start() {
            if (running) {
                return;
            }

            running = true;
            intervalId = setInterval(() => {
                remaining -= 1;
                const elapsed = duration - remaining;
                onTick(remaining, elapsed, duration);

                if (remaining <= 0) {
                    clear();
                    onComplete();
                }
            }, 1000);
        }

        function stop() {
            clear();
        }

        function getElapsed() {
            return duration - remaining;
        }

        function getDuration() {
            return duration;
        }

        return {
            reset,
            start,
            stop,
            getElapsed,
            getDuration,
            isRunning: () => running
        };
    }

    window.TypeSprint = window.TypeSprint || {};
    window.TypeSprint.Timer = {
        createTimer
    };
})();
