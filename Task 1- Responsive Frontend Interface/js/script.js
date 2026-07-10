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
  const cards = Array.from(document.querySelectorAll('.card'));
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

  // Contact form (demo)
  const form = document.getElementById('contactForm');
  const formMsg = document.getElementById('formMsg');
  if(form){
    form.addEventListener('submit', (ev)=>{
      ev.preventDefault();
      formMsg.textContent = 'Sending…';
      // simulate send delay, then show persistent thank-you for a short period
      const submitBtn = form.querySelector('button[type="submit"]');
      if(submitBtn) submitBtn.disabled = true;
      setTimeout(()=>{
        form.reset();
        formMsg.textContent = 'Thanks — we will get back to you soon.';
        // keep message visible for 5s, then clear and re-enable button
        setTimeout(()=>{
          formMsg.textContent = '';
          if(submitBtn) submitBtn.disabled = false;
        }, 5000);
      },600);
    });
  }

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




