// Portfolio Interactive Scripts

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initializing Canvas Network Animation
  initNetworkCanvas();

  // 2. Typing Terminal Animation
  initTypingAnimation();

  // 3. Erlang B Traffic Calculator
  initErlangCalculator();

  // 4. Projects Filtering
  initProjectFilters();
});

/* ==========================================
   1. CELLULAR NETWORK CANVAS ANIMATION
   ========================================== */
function initNetworkCanvas() {
  const canvas = document.getElementById('network-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener('resize', () => {
    width = (canvas.width = window.innerWidth);
    height = (canvas.height = window.innerHeight);
    createNodes();
  });

  const nodes = [];
  const gnbCount = 4; // 5G Base Stations
  const ueCount = 45; // User Equipments

  class Node {
    constructor(isGNB) {
      this.isGNB = isGNB;
      if (isGNB) {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.r = Math.random() * 8 + 8; // larger size
        this.color = 'rgba(0, 242, 254, 0.8)';
        this.pulseR = this.r;
        this.pulseDir = 1;
        this.vx = (Math.random() - 0.5) * 0.2;
        this.vy = (Math.random() - 0.5) * 0.2;
      } else {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.r = Math.random() * 2 + 2; // smaller size
        this.color = 'rgba(192, 132, 252, 0.5)';
        this.vx = (Math.random() - 0.5) * 0.8;
        this.vy = (Math.random() - 0.5) * 0.8;
      }
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;

      // Bounce off walls
      if (this.x < 0 || this.x > width) this.vx *= -1;
      if (this.y < 0 || this.y > height) this.vy *= -1;

      // Pulse GNB coverage area
      if (this.isGNB) {
        this.pulseR += 0.5 * this.pulseDir;
        if (this.pulseR > 180 || this.pulseR < this.r) {
          this.pulseDir *= -1;
        }
      }
    }

    draw() {
      // Draw Base station coverage area
      if (this.isGNB) {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.pulseR, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(0, 242, 254, ${Math.max(0, 0.05 * (1 - this.pulseR / 180))})`;
        ctx.lineWidth = 1;
        ctx.stroke();
        
        // Glow effect
        ctx.shadowBlur = 15;
        ctx.shadowColor = 'rgba(0, 242, 254, 0.5)';
      }

      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.fill();

      // Reset shadow
      ctx.shadowBlur = 0;
    }
  }

  function createNodes() {
    nodes.length = 0;
    // Create GNB nodes
    for (let i = 0; i < gnbCount; i++) {
      nodes.push(new Node(true));
    }
    // Create UE nodes
    for (let i = 0; i < ueCount; i++) {
      nodes.push(new Node(false));
    }
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);

    // Update and draw all nodes
    nodes.forEach(node => {
      node.update();
      node.draw();
    });

    // Draw connection links: connect UEs to nearest GNB
    const gnbs = nodes.filter(n => n.isGNB);
    const ues = nodes.filter(n => !n.isGNB);

    ues.forEach(ue => {
      let nearestGNB = null;
      let minDist = Infinity;

      gnbs.forEach(gnb => {
        const dx = ue.x - gnb.x;
        const dy = ue.y - gnb.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < minDist) {
          minDist = dist;
          nearestGNB = gnb;
        }
      });

      // Connect if within a reasonable distance (signal strength threshold)
      if (nearestGNB && minDist < 250) {
        ctx.beginPath();
        ctx.moveTo(ue.x, ue.y);
        ctx.lineTo(nearestGNB.x, nearestGNB.y);
        
        // Dynamic styling: fading line with distance
        const alpha = Math.max(0, 0.25 * (1 - minDist / 250));
        ctx.strokeStyle = `rgba(0, 242, 254, ${alpha})`;
        ctx.lineWidth = 1;
        ctx.stroke();

        // Draw active signaling packet moving along the beam
        const time = Date.now() * 0.002;
        const packetRatio = (time % 1); // 0 to 1 cycle
        const px = ue.x + (nearestGNB.x - ue.x) * packetRatio;
        const py = ue.y + (nearestGNB.y - ue.y) * packetRatio;
        ctx.beginPath();
        ctx.arc(px, py, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(192, 132, 252, ${alpha * 2})`;
        ctx.fill();
      }
    });

    requestAnimationFrame(animate);
  }

  createNodes();
  animate();
}

/* ==========================================
   2. TYPING TERMINAL ANIMATION
   ========================================== */
function initTypingAnimation() {
  const target = document.getElementById('typing-text');
  if (!target) return;

  const roles = [
    'Wireless Systems Researcher',
    '5G/6G Standards Architect',
    'AI-assisted Wireless Networks Engineer'
  ];

  let currentRoleIdx = 0;
  let charIdx = 0;
  let isDeleting = false;
  let typingSpeed = 100;

  function type() {
    const fullText = roles[currentRoleIdx];
    
    if (isDeleting) {
      target.innerHTML = fullText.substring(0, charIdx - 1);
      charIdx--;
      typingSpeed = 50;
    } else {
      target.innerHTML = fullText.substring(0, charIdx + 1);
      charIdx++;
      typingSpeed = 100;
    }

    if (!isDeleting && charIdx === fullText.length) {
      // Pause at full text
      isDeleting = true;
      typingSpeed = 2000; // wait 2s before starting delete
    } else if (isDeleting && charIdx === 0) {
      isDeleting = false;
      currentRoleIdx = (currentRoleIdx + 1) % roles.length;
      typingSpeed = 500; // wait 0.5s before typing next
    }

    setTimeout(type, typingSpeed);
  }

  type();
}

/* ==========================================
   3. ERLANG B TRAFFIC CALCULATOR
   ========================================== */
function initErlangCalculator() {
  const tabs = document.querySelectorAll('.calc-tab');
  const views = document.querySelectorAll('.calc-view');
  
  // Tab Switching
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      views.forEach(v => v.classList.remove('active'));

      tab.classList.add('active');
      const targetView = document.getElementById(tab.dataset.tab);
      if (targetView) targetView.classList.add('active');
    });
  });

  // Iterative Erlang B Formula calculation
  // B(C, A) = (A * B(C-1, A)) / (C + A * B(C-1, A))
  function calculateErlangB(C, A) {
    if (A <= 0) return 0;
    let b = 1.0;
    for (let k = 1; k <= C; k++) {
      b = (A * b) / (k + A * b);
    }
    return b;
  }

  // Find C for a given A and target Blocking Probability B
  function solveForC(A, targetB) {
    if (A <= 0 || targetB <= 0 || targetB >= 1) return 0;
    let C = 1;
    let b = calculateErlangB(C, A);
    while (b > targetB && C < 5000) {
      C++;
      b = calculateErlangB(C, A);
    }
    return { C, actualB: b };
  }

  // Calc Mode 1: Evaluate Blocking Probability
  const evaluateBtn = document.getElementById('btn-calc-prob');
  if (evaluateBtn) {
    evaluateBtn.addEventListener('click', () => {
      const loadInput = parseFloat(document.getElementById('calc-load').value);
      const channelsInput = parseInt(document.getElementById('calc-channels').value);
      
      const placeholder = document.getElementById('placeholder-prob');
      const display = document.getElementById('display-prob');
      
      if (isNaN(loadInput) || loadInput <= 0 || isNaN(channelsInput) || channelsInput <= 0) {
        alert('Please enter valid positive values for traffic load and channels.');
        return;
      }

      const blockProb = calculateErlangB(channelsInput, loadInput);
      const carriedTraffic = loadInput * (1 - blockProb);
      const blockedTraffic = loadInput * blockProb;

      // UI update
      document.getElementById('res-prob-val').innerText = (blockProb * 100).toFixed(4);
      document.getElementById('res-prob-load').innerText = loadInput.toFixed(2) + ' Erlangs';
      document.getElementById('res-prob-channels').innerText = channelsInput;
      document.getElementById('res-prob-carried').innerText = carriedTraffic.toFixed(2) + ' Erlangs';
      
      const badge = document.getElementById('res-prob-status');
      badge.className = 'result-badge';
      if (blockProb <= 0.01) {
        badge.innerText = 'Excellent (SLA Compliant)';
        badge.classList.add('success');
      } else if (blockProb <= 0.02) {
        badge.innerText = 'Optimal (Standard Target)';
        badge.classList.add('success');
      } else if (blockProb <= 0.05) {
        badge.innerText = 'Acceptable (High Load)';
      } else {
        badge.innerText = 'Congested (Upgrade Required)';
        badge.classList.add('warning');
      }

      placeholder.style.display = 'none';
      display.classList.add('active');
    });
  }

  // Calc Mode 2: Solve Required Channels
  const solveBtn = document.getElementById('btn-calc-solve');
  if (solveBtn) {
    solveBtn.addEventListener('click', () => {
      const loadInput = parseFloat(document.getElementById('solve-load').value);
      const targetInput = parseFloat(document.getElementById('solve-gos').value) / 100; // convert percentage to decimal
      
      const placeholder = document.getElementById('placeholder-solve');
      const display = document.getElementById('display-solve');
      
      if (isNaN(loadInput) || loadInput <= 0 || isNaN(targetInput) || targetInput <= 0 || targetInput >= 1) {
        alert('Please enter valid positive numbers. Grade of Service must be between 0% and 100%.');
        return;
      }

      const result = solveForC(loadInput, targetInput);
      const carriedTraffic = loadInput * (1 - result.actualB);

      // UI update
      document.getElementById('res-solve-val').innerText = result.C;
      document.getElementById('res-solve-load').innerText = loadInput.toFixed(2) + ' Erlangs';
      document.getElementById('res-solve-gos').innerText = (targetInput * 100).toFixed(1) + '%';
      document.getElementById('res-solve-actual').innerText = (result.actualB * 100).toFixed(4) + '%';
      document.getElementById('res-solve-carried').innerText = carriedTraffic.toFixed(2) + ' Erlangs';

      placeholder.style.display = 'none';
      display.classList.add('active');
    });
  }
}

/* ==========================================
   4. PROJECTS FILTERING
   ========================================== */
function initProjectFilters() {
  const filters = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.project-card');

  filters.forEach(btn => {
    btn.addEventListener('click', () => {
      // Remove active from all
      filters.forEach(f => f.classList.remove('active'));
      // Add active to current
      btn.classList.add('active');

      const filterVal = btn.dataset.filter;

      cards.forEach(card => {
        const tags = card.dataset.tags.split(',');
        if (filterVal === 'all' || tags.includes(filterVal)) {
          card.style.display = 'flex';
          card.style.opacity = '0';
          setTimeout(() => {
            card.style.transition = 'opacity 0.4s ease';
            card.style.opacity = '1';
          }, 50);
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}
