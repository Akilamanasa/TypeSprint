(function () {
    function createPopup(elements) {
        const canvas = elements.confettiCanvas;
        const context = canvas.getContext("2d");
        let animationId = null;

        function resizeCanvas() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }

        function confetti() {
            resizeCanvas();
            const colors = ["#14b8a6", "#f59e0b", "#22c55e", "#ef4444", "#f8fafc"];
            const pieces = Array.from({ length: 140 }, () => ({
                x: Math.random() * canvas.width,
                y: Math.random() * -canvas.height,
                size: 4 + Math.random() * 7,
                speed: 2 + Math.random() * 4,
                rotation: Math.random() * 360,
                color: colors[Math.floor(Math.random() * colors.length)]
            }));
            const start = performance.now();

            function draw(now) {
                context.clearRect(0, 0, canvas.width, canvas.height);

                pieces.forEach((piece) => {
                    piece.y += piece.speed;
                    piece.x += Math.sin((now + piece.y) / 180) * 1.4;
                    piece.rotation += 6;

                    context.save();
                    context.translate(piece.x, piece.y);
                    context.rotate((piece.rotation * Math.PI) / 180);
                    context.fillStyle = piece.color;
                    context.fillRect(-piece.size / 2, -piece.size / 2, piece.size, piece.size * 0.65);
                    context.restore();
                });

                if (now - start < 2600) {
                    animationId = requestAnimationFrame(draw);
                } else {
                    context.clearRect(0, 0, canvas.width, canvas.height);
                    animationId = null;
                }
            }

            if (animationId) {
                cancelAnimationFrame(animationId);
            }
            animationId = requestAnimationFrame(draw);
        }

        function show(result, shouldCelebrate) {
            elements.finalWpm.textContent = result.wpm;
            elements.finalAccuracy.textContent = `${result.accuracy}%`;
            elements.finalTime.textContent = result.elapsedSeconds;
            elements.popup.classList.add("show");
            elements.popup.setAttribute("aria-hidden", "false");
            elements.popupRestartBtn.focus();

            if (shouldCelebrate) {
                confetti();
            }
        }

        function hide() {
            elements.popup.classList.remove("show");
            elements.popup.setAttribute("aria-hidden", "true");
            if (animationId) {
                cancelAnimationFrame(animationId);
                animationId = null;
            }
            context.clearRect(0, 0, canvas.width, canvas.height);
        }

        return { show, hide, confetti };
    }

    window.TypeSprint = window.TypeSprint || {};
    window.TypeSprint.Popup = {
        createPopup
    };
})();
