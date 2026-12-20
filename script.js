
const menu = document.querySelector('.menu');
const nav = document.querySelector('.header nav');

if (menu && nav) {
    menu.addEventListener('click', () => {
        const open = nav.classList.toggle('open');
        menu.setAttribute('aria-expanded', String(open));
    });

    nav.querySelectorAll('a').forEach(a => {
        a.addEventListener('click', () => {
            nav.classList.remove('open');
            menu.setAttribute('aria-expanded', 'false');
        });
    });
}

const year = document.getElementById('year');
if (year) {
    year.textContent = new Date().getFullYear();
}

const form = document.getElementById('contact-form');
const status = document.getElementById('form-status');

if (form) {
    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        const button = form.querySelector('button[type="submit"]');

        status.textContent = '';
        button.disabled = true;
        button.textContent = 'Sending…';

        try {
            const name = form.elements.namedItem('name').value.trim();
            const email = form.elements.namedItem('email').value.trim();
            const subject = form.elements.namedItem('subject').value.trim();
            const message = form.elements.namedItem('message').value.trim();

            if (!window.portfolioSupabase) {
                throw new Error('Supabase is not configured. Check config.js.');
            }

            const [emailResult, databaseResult] = await Promise.allSettled([
                emailjs.sendForm(
                    'service_gmail_portfolio',
                    'template_5x2156w',
                    form,
                    {
                        publicKey: 'voQLaDD3-3fba7MP2'
                    }
                ),

                window.portfolioSupabase
                    .from('contact_messages')
                    .insert([{
                        name: name,
                        email: email,
                        subject: subject,
                        message: message
                    }])
            ]);

            const emailSent = emailResult.status === 'fulfilled';

            const databaseSaved =
                databaseResult.status === 'fulfilled' &&
                !databaseResult.value.error;

            if (emailSent && databaseSaved) {
                form.reset();
                status.textContent =
                    'Thank you! Your message was sent to Gmail and saved in the admin inbox.';
            } 
            else if (emailSent && !databaseSaved) {
                console.error(
                    'Supabase error:',
                    databaseResult.reason || databaseResult.value.error
                );

                form.reset();
                status.textContent =
                    'Your email was sent, but saving to the admin inbox failed.';
            } 
            else if (!emailSent && databaseSaved) {
                console.error('EmailJS error:', emailResult.reason);

                form.reset();
                status.textContent =
                    'Your message was saved in the admin inbox, but email delivery failed.';
            } 
            else {
                console.error('EmailJS error:', emailResult.reason);
                console.error(
                    'Supabase error:',
                    databaseResult.reason || databaseResult.value.error
                );

                status.textContent =
                    'Your message could not be sent or saved. Please try again.';
            }

        } catch (error) {
            console.error('Contact form error:', error);
            status.textContent =
                error.message || 'Sorry, your message could not be sent. Please try again.';

        } finally {
            button.disabled = false;
            button.textContent = 'Send message ↗';
        }
    });
}
