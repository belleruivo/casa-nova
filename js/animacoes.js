/* Aparece suavemente ao rolar a página. Sem JS ou com "reduzir movimento", tudo já fica visível. */
(function () {
  var reduzir = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var alvos = document.querySelectorAll('.historia-texto > *, .fotos-historia .polaroid, .passo, #pix .wrap > *, .faq details, .secao h2');
  if (reduzir || !('IntersectionObserver' in window)) { document.documentElement.classList.remove('anima'); return; }
  var io = new IntersectionObserver(function (itens) {
    itens.forEach(function (i) { if (i.isIntersecting) { i.target.classList.add('vis'); io.unobserve(i.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  Array.prototype.forEach.call(alvos, function (el, n) {
    el.classList.add('rev');
    el.style.setProperty('--atraso', ((n % 3) * 0.12) + 's');
    io.observe(el);
  });
})();
