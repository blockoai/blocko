document.addEventListener('blko:lt4:pick', e => { const h = e.target.closest('.blko-lt4-ledge'); if (h) h.dataset.picked = h.dataset.picked === 'a' ? 'b' : 'a'; });
