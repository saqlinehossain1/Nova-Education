import React, { useEffect, useRef } from 'react';

const BackgroundEffect = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    // --- Canvas Grid Animation ---
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    let mouse = { x: null, y: null, targetX: null, targetY: null };

    const handleMouseMove = (e) => {
      mouse.targetX = e.clientX;
      mouse.targetY = e.clientY;
    };

    const handleMouseLeave = () => {
      mouse.targetX = null;
      mouse.targetY = null;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);

    const tickMouse = () => {
      if (mouse.targetX !== null) {
        if (mouse.x === null) {
          mouse.x = mouse.targetX;
          mouse.y = mouse.targetY;
        } else {
          mouse.x += (mouse.targetX - mouse.x) * 0.08;
          mouse.y += (mouse.targetY - mouse.y) * 0.08;
        }
      } else {
        mouse.x = null;
        mouse.y = null;
      }
    };

    const spacing = 50;

    let animationFrameId;
    const drawGrid = () => {
      ctx.clearRect(0, 0, width, height);
      tickMouse();

      for (let x = 25; x < width; x += spacing) {
        for (let y = 25; y < height; y += spacing) {
          let r = 1.0;
          let opacity = 0.06;

          if (mouse.x !== null) {
            let dx = mouse.x - x;
            let dy = mouse.y - y;
            let dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < 150) {
              let factor = 1 - dist / 150;
              r = 1.0 + factor * 2.2;
              opacity = 0.06 + factor * 0.22;
            }
          }

          ctx.fillStyle = `rgba(34, 197, 94, ${opacity})`;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      animationFrameId = requestAnimationFrame(drawGrid);
    };

    drawGrid();

    // --- Custom Glowing Cursor ---
    const isTouch = window.matchMedia('(hover: none)').matches;
    let dot, outline;
    let cursorAnimId;

    if (!isTouch) {
      dot = document.createElement('div');
      outline = document.createElement('div');
      dot.className = 'custom-cursor-dot';
      outline.className = 'custom-cursor-outline';
      document.body.appendChild(dot);
      document.body.appendChild(outline);

      let cMouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
      let isMoving = false;

      const onCursorMove = (e) => {
        cMouse.targetX = e.clientX;
        cMouse.targetY = e.clientY;

        if (!isMoving) {
          dot.classList.add('cursor-moving');
          outline.classList.add('cursor-moving');
          isMoving = true;
        }
      };

      window.addEventListener('mousemove', onCursorMove);

      const updateCursor = () => {
        cMouse.x += (cMouse.targetX - cMouse.x) * 0.18;
        cMouse.y += (cMouse.targetY - cMouse.y) * 0.18;

        dot.style.left = `${cMouse.targetX}px`;
        dot.style.top = `${cMouse.targetY}px`;

        outline.style.left = `${cMouse.x}px`;
        outline.style.top = `${cMouse.y}px`;

        cursorAnimId = requestAnimationFrame(updateCursor);
      };
      updateCursor();

      // Setup hover states dynamically
      const handleMouseEnter = () => document.body.classList.add('cursor-hover-active');
      const handleMouseLeaveHover = () => document.body.classList.remove('cursor-hover-active');

      const applyHoverListeners = () => {
        const hoverables = document.querySelectorAll(
          'a, button, select, input, textarea, .faq-header, .module-header, .btn'
        );
        hoverables.forEach((el) => {
          if (el.dataset.hasCursorHover) return;
          el.dataset.hasCursorHover = 'true';
          el.addEventListener('mouseenter', handleMouseEnter);
          el.addEventListener('mouseleave', handleMouseLeaveHover);
        });
      };

      // Poll periodically to apply hover classes to new dynamic elements (e.g. routes shift)
      const interval = setInterval(applyHoverListeners, 1000);

      return () => {
        window.removeEventListener('resize', handleResize);
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseleave', handleMouseLeave);
        window.removeEventListener('mousemove', onCursorMove);
        cancelAnimationFrame(animationFrameId);
        cancelAnimationFrame(cursorAnimId);
        clearInterval(interval);
        if (dot && dot.parentNode) dot.parentNode.removeChild(dot);
        if (outline && outline.parentNode) outline.parentNode.removeChild(outline);
        document.body.classList.remove('cursor-hover-active');
      };
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <>
      <canvas id="bg-canvas" ref={canvasRef}></canvas>
      <div class="ambient-glow"></div>
      <div class="ambient-glow-bottom"></div>
    </>
  );
};

export default BackgroundEffect;
