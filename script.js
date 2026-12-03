document.addEventListener('DOMContentLoaded', () => {
    // ---------- Dark / light mode ----------
    const themeBtn = document.getElementById('theme-toggle');
    let savedTheme = null;
    try { savedTheme = localStorage.getItem('theme'); } catch (e) { /* storage blocked */ }
    if (savedTheme === 'dark') {
        document.body.classList.add('dark');
        themeBtn.textContent = '☀️';
    }

    themeBtn.addEventListener('click', () => {
        const isDark = document.body.classList.toggle('dark');
        themeBtn.textContent = isDark ? '☀️' : '🌙';
        try { localStorage.setItem('theme', isDark ? 'dark' : 'light'); } catch (e) { /* ignore */ }
    });

    // ---------- Animated skill bars ----------
    const fills = document.querySelectorAll('.fill');
    const fillBars = () => fills.forEach(f => { f.style.width = f.dataset.level + '%'; });

    if ('IntersectionObserver' in window) {
        const skills = document.getElementById('skills');
        const observer = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting) {
                fillBars();
                observer.disconnect();
            }
        }, { threshold: 0.3 });
        observer.observe(skills);
    } else {
        fillBars();
    }

    // ---------- Toast for experience timeline ----------
    const toast = document.getElementById('toast');
    let toastTimer;
    const showToast = (text) => {
        toast.textContent = text;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
    };

    document.querySelectorAll('.job').forEach(job => {
        job.addEventListener('click', () => {
            showToast(`Learn more about my role at ${job.dataset.company}!`);
        });
    });

    // ---------- Contact form validation ----------
    const form = document.getElementById('contact-form');
    const msg = document.getElementById('form-msg');

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const message = document.getElementById('message').value.trim();
        const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

        let error = '';
        if (!name) error = 'Please enter your name.';
        else if (!emailOk) error = 'Please enter a valid email address.';
        else if (message.length < 10) error = 'Your message should be at least 10 characters.';

        if (error) {
            msg.textContent = error;
            msg.className = 'form-msg error';
            return;
        }

        msg.textContent = 'Message sent successfully!';
        msg.className = 'form-msg success';
        form.reset();
    });

    // ---------- Download as PDF ----------
    document.getElementById('pdf-btn').addEventListener('click', () => {
        if (typeof html2pdf === 'undefined') {
            showToast('PDF tool is still loading. Try again in a second.');
            return;
        }
        fillBars(); // make sure bars show up in the PDF
        const wasDark = document.body.classList.contains('dark');
        document.body.classList.remove('dark'); // print in light mode

        html2pdf()
            .set({
                margin: 0.3,
                filename: 'Adam_Hofstaedter_Resume.pdf',
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: { scale: 2 },
                jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
            })
            .from(document.getElementById('resume'))
            .save()
            .then(() => { if (wasDark) document.body.classList.add('dark'); });
    });
});
