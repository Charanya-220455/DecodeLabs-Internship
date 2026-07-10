
document.addEventListener('DOMContentLoaded', function(){
  // Nav toggle
  const navToggle = document.getElementById('navToggle');
  const mainNav = document.getElementById('mainNav');
  navToggle.addEventListener('click', ()=>{
    const list = mainNav.querySelector('.nav-list');
    if(list.style.display === 'flex'){
      list.style.display = '';
    } else {
      list.style.display = 'flex';
      list.style.flexDirection = 'column';
    }
  });

  // Footer year
  const year = document.getElementById('year');
  if(year) year.textContent = new Date().getFullYear();

  // Reveal animation for cards using IntersectionObserver (staggered)
  const cards = Array.from(document.querySelectorAll('.card')).filter(c => c.id !== 'contactForm');
  cards.forEach(card=>card.classList.add('fade-up'));
  if('IntersectionObserver' in window){
    const obs = new IntersectionObserver((entries, observer)=>{
      entries.forEach((entry, idx)=>{
        if(entry.isIntersecting){
          const el = entry.target;
          const order = cards.indexOf(el);
          el.style.transitionDelay = `${order * 80}ms`;
          el.classList.add('is-visible');
          observer.unobserve(el);
        }
      });
    },{threshold:0.15});
    cards.forEach(c=>obs.observe(c));
  } else {
    // fallback: show immediately
    cards.forEach((c,i)=>{c.classList.add('is-visible');c.style.transitionDelay = `${i*60}ms`});
  }

  // Add original tilt-style transitions for pointer devices (hover-capable)
  if (window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    cards.forEach(card=>{
      let rect = null;
      function onMove(e){
        rect = rect || card.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width/2;
        const y = e.clientY - rect.top - rect.height/2;
        // subtle rotate and lift, keep transitions in CSS for smoothness
        card.style.transform = `perspective(800px) rotateX(${ -y/24 }deg) rotateY(${ x/24 }deg) translateY(-6px)`;
      }
      function onLeave(){
        card.style.transform = '';
        rect = null;
      }
      card.addEventListener('mousemove', onMove);
      card.addEventListener('mouseleave', onLeave);
      card.addEventListener('mouseenter', ()=>{
        card.style.transition = 'transform .28s cubic-bezier(.2,.9,.2,1)';
      });
    });
  }

  // Click reaction: expand / collapse card detail panel
  function closeOtherCards(activeCard){
    cards.forEach(c=>{
      if(c!==activeCard && c.classList.contains('active')){
        c.classList.remove('active');
      }
    });
  }

  cards.forEach(card=>{
    card.setAttribute('tabindex','0');
    card.addEventListener('click', (e)=>{
      const already = card.classList.contains('active');
      if(!already){
        closeOtherCards(card);
        // toggle active state without inserting a detail panel
        requestAnimationFrame(()=> card.classList.add('active'));
      } else {
        card.classList.remove('active');
      }
    });
    card.addEventListener('keydown', (ev)=>{
      if(ev.key === 'Enter' || ev.key === ' '){
        ev.preventDefault();
        card.click();
      }
    });
  });

  const API_BASE = '/api';

  async function fetchJson(endpoint) {
    const response = await fetch(`${API_BASE}${endpoint}?t=${new Date().getTime()}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch ${endpoint}: ${response.status}`);
    }
    const result = await response.json();
    if (!result || !result.success) {
      throw new Error(`API error for ${endpoint}`);
    }
    return result.data;
  }

  function renderRoadmaps(data) {
    const container = document.getElementById('roadmapsList');
    if (!container) return;
    container.innerHTML = data.map(item => `
      <article class="card roadmap" tabindex="0">
        <div class="card-icon blue">${item._id.toUpperCase()}</div>
        <h3>${item.title}</h3>
        <p>${item.description}</p>
        <a class="card-link" href="#">View Path →</a>
      </article>
    `).join('');
  }

  function renderTools(data) {
    const container = document.getElementById('toolsList');
    if (!container) return;
    container.innerHTML = data.map(item => `
      <div class="tool card" tabindex="0">
        <div class="tool-icon"><i class="fa-solid fa-cube" aria-hidden="true"></i></div>
        <h4>${item.name}</h4>
        <p>${item.description}</p>
      </div>
    `).join('');
  }

  function renderCourses(data) {
    const container = document.getElementById('coursesList');
    if (!container) return;
    container.innerHTML = data.map(item => `
      <article class="course card">
        ${item.image ? `<img class="course-thumb" src="${item.image}" alt="${item.title} thumbnail" onerror="this.onerror=null;this.replaceWith(Object.assign(document.createElement('div'),{className:'course-thumb-placeholder'}));"/>` : '<div class="course-thumb-placeholder"></div>'}
        <div class="course-body">
          <h4>${item.title}</h4>
          <p>${item.description}</p>
          <a class="btn small start-course" href="#" data-course-id="${item._id}">Start Course</a>
        </div>
      </article>
    `).join('');
  }

  // Handle "Start Course" clicks separately from the generic card click/keydown
  // behaviour above, so it doesn't get swallowed by the card's expand/collapse
  // logic and doesn't just jump to the top of the page via href="#".
  document.addEventListener('click', (e) => {
    const link = e.target.closest('.start-course');
    if (!link) return;
    e.preventDefault();
    e.stopPropagation();
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  });

  function renderCareers(data) {
    const container = document.getElementById('careersList');
    if (!container) return;
    container.innerHTML = data.map(item => `
      <div class="career card">
        <h4>${item.title}</h4>
        <p>${item.description}</p>
      </div>
    `).join('');
  }

  function renderResources(data) {
    const container = document.getElementById('resourcesList');
    if (!container) return;
    container.innerHTML = data.map(item => `
      <article class="resource card">
        <h4>${item.title}</h4>
        <p>${item.description}</p>
      </article>
    `).join('');
  }

  async function loadDynamicContent() {
    try {
      const [roadmaps, tools, courses, careers, resources] = await Promise.all([
        fetchJson('/roadmaps'),
        fetchJson('/tools'),
        fetchJson('/courses'),
        fetchJson('/careers'),
        fetchJson('/resources')
      ]);
      renderRoadmaps(roadmaps);
      renderTools(tools);
      renderCourses(courses);
      renderCareers(careers);
      renderResources(resources);
    } catch (error) {
      console.error(error);
    }
  }

  const form = document.getElementById('contactForm');
  const formMsg = document.getElementById('formMsg');
  if (form) {
    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const submitBtn = form.querySelector('button[type="submit"]');
      const formData = new FormData(form);
      const payload = {
        name: formData.get('name')?.toString().trim(),
        email: formData.get('email')?.toString().trim(),
        message: formData.get('message')?.toString().trim()
      };

      formMsg.textContent = 'Sending…';
      if (submitBtn) submitBtn.disabled = true;

      try {
        const response = await fetch(`${API_BASE}/contact`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        });
        const result = await response.json();

        if (!response.ok) {
          const errorMessage = result?.message || 'Unable to send your message.';
          const fieldErrors = Array.isArray(result?.errors) ? result.errors.map(err => err.message).join(' ') : '';
          formMsg.textContent = `${errorMessage} ${fieldErrors}`.trim();
          return;
        }

        form.reset();
        formMsg.textContent = result.message || 'Thanks — we will get back to you soon.';
      } catch (error) {
        console.error(error);
        formMsg.textContent = 'Server error. Please try again later.';
      } finally {
        setTimeout(() => {
          formMsg.textContent = '';
          if (submitBtn) submitBtn.disabled = false;
        }, 5000);
      }
    });
  }

  loadDynamicContent();

  // Hero typing animation (continuous loop: type -> pause -> delete -> repeat)
  (function(){
    const el = document.getElementById('heroType');
    if(!el) return;
    const text = el.dataset.text || el.textContent || '';
    el.textContent = '';
    const speed = 120; // ms per char (slower)
    const pauseAfter = 1800; // ms to wait after full text
    const pauseBefore = 700; // ms to wait before retyping

    function typeText(){
      return new Promise(resolve=>{
        let i = 0;
        const t = setInterval(()=>{
          el.textContent += text.charAt(i);
          i++;
          if(i >= text.length){
            clearInterval(t);
            setTimeout(resolve, pauseAfter);
          }
        }, speed);
      });
    }

    function deleteText(){
      return new Promise(resolve=>{
        let i = el.textContent.length;
        const t = setInterval(()=>{
          el.textContent = el.textContent.slice(0, i-1);
          i--;
          if(i <= 0){
            clearInterval(t);
            setTimeout(resolve, pauseBefore);
          }
        }, Math.max(40, speed-20));
      });
    }

    async function loop(){
      while(true){
        await typeText();
        await deleteText();
      }
    }

    loop();
  })();
});