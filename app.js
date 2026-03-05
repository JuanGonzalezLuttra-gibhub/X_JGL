// 1. Identificación del dispositivo
const getDeviceId = () => {
    let deviceId = localStorage.getItem('device_id');
    if (!deviceId) {
        deviceId = 'device_' + Math.random().toString(36).substr(2, 9);
        localStorage.setItem('device_id', deviceId);
    }
    return deviceId;
};
const DEVICE_ID = getDeviceId();

// 2. Funciones de Datos
async function fetchPosts() {
    try {
        const { data, error } = await sb
            .from('posts')
            .select(`
                *,
                likes:likes(device_id)
            `)
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data || [];
    } catch (err) {
        console.error('Error fetching posts:', err);
        return [];
    }
}

async function createPost(content) {
    const { error } = await sb.from('posts').insert([{ content, author_id: DEVICE_ID }]);
    if (error) {
        alert('Error al publicar: ' + error.message);
    } else {
        window.location.hash = '#';
        render('feed'); // Forzar render
    }
}

async function toggleLike(postId) {
    try {
        const { data: existing } = await sb.from('likes')
            .select('*')
            .eq('post_id', postId)
            .eq('device_id', DEVICE_ID)
            .maybeSingle();

        if (existing) {
            await sb.from('likes').delete().eq('post_id', postId).eq('device_id', DEVICE_ID);
        } else {
            await sb.from('likes').insert([{ post_id: postId, device_id: DEVICE_ID }]);
        }
    } catch (err) {
        console.error('Error toggling like:', err);
    }
    render('feed');
}

async function deletePost(postId) {
    if (confirm('¿Seguro que quieres borrar este post?')) {
        await sb.from('posts').delete().eq('id', postId).eq('author_id', DEVICE_ID);
        render('feed');
    }
}

// 3. Enrutador y Renderizado
const render = async (view) => {
    const app = document.getElementById('app');

    if (view === 'feed') {
        app.innerHTML = `
            <header>
                <h1>X JGL</h1>
                <a href="#new" class="btn-primary">Nuevo Post</a>
            </header>
            <div id="posts-container"></div>
        `;
        const posts = await fetchPosts();
        const container = document.getElementById('posts-container');
        if (posts.length === 0) {
            container.innerHTML = '<div style="padding: 40px; text-align: center; color: var(--text-dim);">No hay posts todavía. ¡Empieza la conversación!</div>';
        } else {
            container.innerHTML = posts.map(post => {
                const isLiked = post.likes?.some(l => l.device_id === DEVICE_ID);
                const isAuthor = post.author_id === DEVICE_ID;
                const date = new Date(post.created_at).toLocaleString([], {
                    day: '2-digit',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit'
                });
                return `
                    <div class="post">
                        <div class="post-header">
                            <span class="post-author">@${post.author_id.substring(0, 8)}</span>
                            <span class="post-date">• ${date}</span>
                        </div>
                        <p>${post.content}</p>
                        <div class="post-actions">
                            <button class="action-btn ${isLiked ? 'liked' : ''}" onclick="toggleLike('${post.id}')">
                                ${isLiked ? '❤️' : '🤍'} ${post.likes?.length || 0}
                            </button>
                            ${isAuthor ? `
                                <button class="action-btn" onclick="deletePost('${post.id}')" title="Eliminar">
                                    🗑️
                                </button>
                            ` : ''}
                        </div>
                    </div>
                `;
            }).join('');
        }
    } else if (view === 'new') {
        app.innerHTML = `
            <header>
                <a href="#" class="back-link">⬅️ Cancelar</a>
                <button id="submit-btn" class="btn-primary">Publicar</button>
            </header>
            <div class="new-post-container">
                <textarea id="post-content" placeholder="¿Qué está pasando?" autofocus></textarea>
            </div>
        `;
        document.getElementById('submit-btn').onclick = () => {
            const content = document.getElementById('post-content').value.trim();
            if (content) createPost(content);
        };
    }
};

window.addEventListener('hashchange', () => render(window.location.hash === '#new' ? 'new' : 'feed'));
window.addEventListener('load', () => render(window.location.hash === '#new' ? 'new' : 'feed'));
