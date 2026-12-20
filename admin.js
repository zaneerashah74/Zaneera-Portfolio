
const loginPanel = document.getElementById('login-panel');
const dashboard = document.getElementById('dashboard');
const loginForm = document.getElementById('login-form');
const loginError = document.getElementById('login-error');
const dashError = document.getElementById('dash-error');

let messages = [];

function configured() {
    return Boolean(
        window.portfolioSupabase &&
        window.SUPABASE_URL.startsWith('https://') &&
        !window.SUPABASE_ANON_KEY.startsWith('YOUR_')
    );
}

// Check Supabase configuration
if (!configured()) {
    loginError.textContent =
        'Setup required: Check your Supabase configuration in config.js.';

    document.querySelectorAll(
        '#login-form input, #login-form button'
    ).forEach(el => el.disabled = true);
}

// Check existing login session
async function showSession() {
    if (!configured()) return;

    const { data, error } =
        await window.portfolioSupabase.auth.getSession();

    if (error) {
        console.error('Session error:', error);
        return;
    }

    if (data.session) {
        loginPanel.hidden = true;
        dashboard.hidden = false;
        await loadMessages();
    }
}

// Admin login
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    loginError.textContent = '';

    const { error } =
        await window.portfolioSupabase.auth.signInWithPassword({
            email: document.getElementById('login-email').value.trim(),
            password: document.getElementById('login-password').value
        });

    if (error) {
        loginError.textContent = error.message;
        console.error('Login error:', error);
        return;
    }

    loginPanel.hidden = true;
    dashboard.hidden = false;

    await loadMessages();
});

// Load messages and check administrator permissions
async function loadMessages() {
    dashError.textContent = '';

    console.log('Checking administrator session...');

    // Get logged-in user
    const {
        data: userData,
        error: userError
    } = await window.portfolioSupabase.auth.getUser();

    if (userError || !userData.user) {
        console.error('User authentication error:', userError);

        dashError.textContent =
            'Unable to verify your login. Please sign out and sign in again.';

        return;
    }

    const user = userData.user;

    console.log('Logged-in email:', user.email);
    console.log('Logged-in user ID:', user.id);

    // Check administrator record
    const {
        data: adminData,
        error: adminError
    } = await window.portfolioSupabase
        .from('admin_users')
        .select('user_id')
        .eq('user_id', user.id)
        .maybeSingle();

    console.log('Administrator record:', adminData);
    console.log('Administrator check error:', adminError);

    if (adminError) {
        dashError.textContent =
            'Could not verify administrator permissions: ' +
            adminError.message;

        return;
    }

    if (!adminData) {
        dashError.textContent =
            'This account is not registered as an administrator.';

        return;
    }

    // Retrieve contact messages
    console.log('Fetching contact messages...');

    const {
        data,
        error
    } = await window.portfolioSupabase
        .from('contact_messages')
        .select('*')
        .order('created_at', { ascending: false });

    console.log('Messages returned:', data);
    console.log('Messages query error:', error);

    if (error) {
        dashError.textContent =
            'Unable to load messages: ' + error.message;

        return;
    }

    messages = data || [];

    console.log('Total messages loaded:', messages.length);

    render();
}

// Display messages
function render() {
    const q = document.getElementById('search').value.toLowerCase();
    const filter = document.getElementById('filter').value;

    const unread = messages.filter(m => !m.is_read).length;

    document.getElementById('total-count').textContent =
        messages.length;

    document.getElementById('unread-count').textContent =
        unread;

    const filtered = messages.filter(m =>
        (
            filter === 'all' ||
            (filter === 'read' ? m.is_read : !m.is_read)
        ) &&
        [
            m.name,
            m.email,
            m.subject,
            m.message
        ].join(' ').toLowerCase().includes(q)
    );

    const list = document.getElementById('message-list');

    if (!filtered.length) {
        list.innerHTML =
            '<div class="empty">No messages match this view.</div>';

        return;
    }

    list.replaceChildren();

    filtered.forEach(m => {
        const card = document.createElement('article');

        card.className =
            'message' + (m.is_read ? '' : ' unread');

        const top = document.createElement('div');
        top.className = 'message-top';

        const info = document.createElement('div');

        const heading = document.createElement('h3');
        heading.textContent = m.subject || '(No subject)';

        const meta = document.createElement('div');
        meta.className = 'meta';

        meta.textContent =
            (m.name || '') + ' · ' +
            (m.email || '') + ' · ' +
            new Date(m.created_at).toLocaleString();

        info.append(heading, meta);

        const badge = document.createElement('span');
        badge.className = 'badge';
        badge.textContent = m.is_read ? 'Read' : 'Unread';

        top.append(info, badge);

        const body = document.createElement('p');
        body.className = 'body';
        body.textContent = m.message || '';

        const actions = document.createElement('div');
        actions.className = 'message-actions';

        const mail = document.createElement('a');

        mail.href =
            'mailto:' + encodeURIComponent(m.email || '') +
            '?subject=' +
            encodeURIComponent('Re: ' + (m.subject || ''));

        mail.textContent = 'Reply by email';

        actions.append(mail);

        const mark = document.createElement('button');

        mark.textContent =
            m.is_read ? 'Mark unread' : 'Mark read';

        mark.addEventListener('click', () => {
            updateRead(m.id, !m.is_read);
        });

        actions.append(mark);

        const del = document.createElement('button');

        del.className = 'danger';
        del.textContent = 'Delete';

        del.addEventListener('click', () => {
            deleteMessage(m.id);
        });

        actions.append(del);

        card.append(top, body, actions);

        list.append(card);
    });
}

// Mark messages as read or unread
async function updateRead(id, value) {
    const { error } = await window.portfolioSupabase
        .from('contact_messages')
        .update({ is_read: value })
        .eq('id', id);

    if (error) {
        dashError.textContent = error.message;
        console.error('Update error:', error);
        return;
    }

    await loadMessages();
}

// Delete a message
async function deleteMessage(id) {
    if (!confirm('Delete this message permanently?')) return;

    const { error } = await window.portfolioSupabase
        .from('contact_messages')
        .delete()
        .eq('id', id);

    if (error) {
        dashError.textContent = error.message;
        console.error('Delete error:', error);
        return;
    }

    await loadMessages();
}

// Search messages
document.getElementById('search').addEventListener(
    'input',
    render
);

// Filter messages
document.getElementById('filter').addEventListener(
    'change',
    render
);

// Refresh dashboard
document.getElementById('refresh').addEventListener(
    'click',
    loadMessages
);

// Sign out
document.getElementById('signout').addEventListener(
    'click',
    async () => {
        await window.portfolioSupabase.auth.signOut();

        messages = [];

        dashboard.hidden = true;
        loginPanel.hidden = false;
    }
);

// Start dashboard
showSession();
