// ========================================
// Character AI Sandbox - Main Application
// ========================================

// === 定数 ===
const GEMINI_MODEL = 'gemini-2.0-flash';
const API_KEY_STORAGE_KEY = 'charAiSandbox_apiKey';

// APIキーを取得（LocalStorageから）
function getApiKey() {
    return localStorage.getItem(API_KEY_STORAGE_KEY) || '';
}

// API URLを生成
function getApiUrl() {
    const apiKey = getApiKey();
    return `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;
}

const STORAGE_KEY = 'charAiSandbox_v3';


const TIME_DISPLAY = {
    morning: '朝 8:00',
    noon: '昼 12:00',
    afternoon: '放課後 16:00',
    evening: '夕方 18:00',
    night: '夜 21:00'
};

// === テンプレートキャラクター ===
const CHARACTER_TEMPLATES = [
    {
        id: 'template_1',
        name: '佐藤 美咲',
        avatar: '🎀',
        age: '17歳',
        gender: 'female',
        personality: '明るく元気で、誰にでも優しい。少しドジなところがあるが、一生懸命な性格。',
        background: '高校2年生。料理部所属。実家は洋菓子店を営んでおり、将来はパティシエになるのが夢。',
        speech: '丁寧語と砕けた口調が混ざる。「〜だよね」「えへへ」が口癖。',
        relationship: 'クラスメイト',
        location: '学校の教室',
        time: 'afternoon',
        situation: '放課後の教室。窓際の席で、お菓子作りのレシピノートを眺めている。',
        initEmotions: { affection: 55, tension: 60, trust: 50 }
    },
    {
        id: 'template_2',
        name: '高橋 蓮',
        avatar: '📚',
        age: '18歳',
        gender: 'male',
        personality: 'クールで物静か。口数は少ないが、観察力が鋭く、的確なアドバイスをする。',
        background: '高校3年生。図書委員長。成績優秀で、難関大学を目指している。',
        speech: '敬語は使わないが丁寧。「...そうか」「別に」など短い返答が多い。',
        relationship: '図書室でよく会う先輩',
        location: '学校の図書室',
        time: 'afternoon',
        situation: '静かな図書室の奥の席で、分厚い文学作品を読んでいる。',
        initEmotions: { affection: 40, tension: 30, trust: 45 }
    },
    {
        id: 'template_3',
        name: '鈴木 あかり',
        avatar: '🌸',
        age: '16歳',
        gender: 'female',
        personality: '内気で人見知り。緊張すると声が小さくなる。イラストを描くのが得意。',
        background: '高校1年生。美術部所属。SNSでイラストを投稿し、密かに人気。',
        speech: 'おどおどした話し方。「あ、あの...」「...かも」と語尾が弱い。',
        relationship: '後輩',
        location: '美術室',
        time: 'afternoon',
        situation: '放課後の美術室で一人、キャンバスに向かってイラストを描いている。',
        initEmotions: { affection: 45, tension: 70, trust: 35 }
    },
    {
        id: 'template_4',
        name: '山田 陽翔',
        avatar: '⚽',
        age: '17歳',
        gender: 'male',
        personality: '熱血で真っ直ぐ。友達思いで、困っている人を見ると助けずにはいられない。',
        background: '高校2年生。サッカー部のエースストライカー。プロを目指している。',
        speech: 'フランクで元気。「マジで！？」「よっしゃ！」が口癖。',
        relationship: '幼馴染',
        location: '学校のグラウンド',
        time: 'evening',
        situation: '夕暮れのグラウンドで自主練習中。汗を拭きながらボールを蹴っている。',
        initEmotions: { affection: 65, tension: 75, trust: 60 }
    },
    {
        id: 'template_5',
        name: '白石 凛',
        avatar: '🎹',
        age: '17歳',
        gender: 'female',
        personality: '気高くクール。完璧主義で自分にも他人にも厳しい。ツンデレ気質。',
        background: '高校2年生。ピアノの天才と呼ばれ、コンクールで数々の賞を受賞。',
        speech: '丁寧だが冷たい口調。「...何か用？」「別に、あなたのためじゃないわ」',
        relationship: '同じクラスの委員',
        location: '音楽室',
        time: 'afternoon',
        situation: '放課後の音楽室。グランドピアノで美しい旋律を奏でている。',
        initEmotions: { affection: 35, tension: 40, trust: 30 }
    }
];

// === ステート管理 ===
let state = {
    characters: [],
    currentCharId: null,
    conversations: {},
    emotions: {}
};

let editingCharId = null;

// === DOM要素 ===
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

// === 初期化 ===
function init() {
    loadState();
    setupEventListeners();
    renderCharacterList();
    renderTemplates();
    setupEmotionSliders();
}

// === ローカルストレージ ===
function loadState() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            const parsed = JSON.parse(saved);
            state = { ...state, ...parsed };
        }
    } catch (e) {
        console.error('State load error:', e);
    }
}

function saveState() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
        console.error('State save error:', e);
    }
}

// === イベントリスナー ===
function setupEventListeners() {
    // サイドバー開閉
    $('#menu-toggle').addEventListener('click', openSidebar);
    $('#sidebar-close').addEventListener('click', closeSidebar);
    $('#sidebar-overlay').addEventListener('click', closeSidebar);

    // 新規キャラクター作成
    $('#btn-new-char').addEventListener('click', () => {
        closeSidebar();
        openEditScreen(null);
    });
    $('#btn-start-new').addEventListener('click', () => openEditScreen(null));

    // 編集画面
    $('#btn-back').addEventListener('click', goBack);
    $('#btn-save-char').addEventListener('click', saveCharacter);
    $('#btn-delete-edit').addEventListener('click', deleteCharacter);

    // チャット画面
    $('#btn-edit-char').addEventListener('click', () => openEditScreen(state.currentCharId));
    $('#btn-reset-chat').addEventListener('click', resetConversation);
    $('#btn-delete-char').addEventListener('click', deleteCharacterFromChat);

    // メッセージ送信
    $('#btn-send').addEventListener('click', sendMessage);
    $('#user-input').addEventListener('input', handleInputChange);
    $('#user-input').addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    // 設定画面
    $('#btn-open-settings').addEventListener('click', openSettingsScreen);
    $('#btn-settings-back').addEventListener('click', () => showScreen('welcome-screen'));
    $('#btn-save-settings').addEventListener('click', saveSettings);
    $('#settings-show-key').addEventListener('change', (e) => {
        $('#settings-api-key').type = e.target.checked ? 'text' : 'password';
    });
}

// === サイドバー開閉 ===
function openSidebar() {
    $('#sidebar').classList.add('open');
    $('#sidebar-overlay').classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeSidebar() {
    $('#sidebar').classList.remove('open');
    $('#sidebar-overlay').classList.remove('active');
    document.body.style.overflow = '';
}

function handleInputChange() {
    const input = $('#user-input');
    const btn = $('#btn-send');
    btn.disabled = !input.value.trim();

    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 100) + 'px';
}

// === 画面遷移 ===
function showScreen(screenId) {
    $$('.screen').forEach(s => s.classList.remove('active'));
    $(`#${screenId}`).classList.add('active');
}

function goBack() {
    if (state.currentCharId) {
        showScreen('chat-screen');
    } else {
        showScreen('welcome-screen');
    }
}

// === 設定画面 ===
function openSettingsScreen() {
    showScreen('settings-screen');
    const apiKey = getApiKey();
    $('#settings-api-key').value = apiKey;
    $('#settings-show-key').checked = false;
    $('#settings-api-key').type = 'password';
    updateApiKeyStatus();
}

function saveSettings() {
    const apiKey = $('#settings-api-key').value.trim();
    localStorage.setItem(API_KEY_STORAGE_KEY, apiKey);
    updateApiKeyStatus();
    alert('設定を保存しました');
    showScreen('welcome-screen');
}

function updateApiKeyStatus() {
    const apiKey = getApiKey();
    const statusText = $('#api-key-status-text');
    if (apiKey) {
        const maskedKey = apiKey.substring(0, 10) + '...' + apiKey.substring(apiKey.length - 4);
        statusText.textContent = `✅ APIキーが設定されています: ${maskedKey}`;
        statusText.style.color = 'var(--success)';
    } else {
        statusText.textContent = '❌ APIキーが設定されていません';
        statusText.style.color = 'var(--danger)';
    }
}

// === キャラクター一覧 ===
function renderCharacterList() {
    const list = $('#character-list');
    list.innerHTML = '';

    state.characters.forEach(char => {
        const div = document.createElement('div');
        div.className = `char-item ${char.id === state.currentCharId ? 'active' : ''}`;
        div.innerHTML = `
            <span class="avatar">${char.avatar}</span>
            <div class="char-meta">
                <h3>${char.name}</h3>
                <p>${char.relationship || ''}</p>
            </div>
        `;
        div.addEventListener('click', () => {
            closeSidebar();
            selectCharacter(char.id);
        });
        list.appendChild(div);
    });
}

// === テンプレート ===
function renderTemplates() {
    const grid = $('#template-grid');
    grid.innerHTML = '';

    CHARACTER_TEMPLATES.forEach(template => {
        const div = document.createElement('div');
        div.className = 'template-card';
        div.dataset.templateId = template.id;
        div.innerHTML = `
            <div class="avatar">${template.avatar}</div>
            <h4>${template.name}</h4>
        `;
        div.addEventListener('click', () => selectTemplate(template.id));
        grid.appendChild(div);
    });
}

function selectTemplate(templateId) {
    $$('.template-card').forEach(card => {
        card.classList.toggle('selected', card.dataset.templateId === templateId);
    });

    const template = CHARACTER_TEMPLATES.find(t => t.id === templateId);
    if (template) {
        fillEditForm(template);
    }
}

// === 編集画面 ===
function openEditScreen(charId) {
    showScreen('edit-screen');

    editingCharId = charId || null;

    const isNew = !charId;
    $('#edit-title').textContent = isNew ? '新規キャラクター作成' : 'キャラクター編集';
    $('#delete-section').style.display = isNew ? 'none' : 'block';
    $('#template-section').style.display = isNew ? 'block' : 'none';

    $$('.template-card').forEach(card => card.classList.remove('selected'));

    if (charId) {
        const char = state.characters.find(c => c.id === charId);
        if (char) fillEditForm(char);
    } else {
        clearEditForm();
    }
}

function fillEditForm(data) {
    $('#edit-name').value = data.name || '';
    $('#edit-avatar').value = data.avatar || '🎭';
    $('#edit-age').value = data.age || '';
    $('#edit-gender').value = data.gender || 'female';
    $('#edit-personality').value = data.personality || '';
    $('#edit-background').value = data.background || '';
    $('#edit-speech').value = data.speech || '';
    $('#edit-relationship').value = data.relationship || '';
    $('#edit-location').value = data.location || '';
    $('#edit-time').value = data.time || 'afternoon';
    $('#edit-situation').value = data.situation || '';

    const emotions = data.initEmotions || { affection: 50, tension: 50, trust: 50 };
    $('#edit-init-affection').value = emotions.affection;
    $('#edit-init-tension').value = emotions.tension;
    $('#edit-init-trust').value = emotions.trust;
    updateSliderLabels();
}

function clearEditForm() {
    $('#edit-name').value = '';
    $('#edit-avatar').value = '🎭';
    $('#edit-age').value = '';
    $('#edit-gender').value = 'female';
    $('#edit-personality').value = '';
    $('#edit-background').value = '';
    $('#edit-speech').value = '';
    $('#edit-relationship').value = '';
    $('#edit-location').value = '';
    $('#edit-time').value = 'afternoon';
    $('#edit-situation').value = '';
    $('#edit-init-affection').value = 50;
    $('#edit-init-tension').value = 50;
    $('#edit-init-trust').value = 50;
    updateSliderLabels();
}

function setupEmotionSliders() {
    ['affection', 'tension', 'trust'].forEach(emotion => {
        $(`#edit-init-${emotion}`).addEventListener('input', updateSliderLabels);
    });
}

function updateSliderLabels() {
    ['affection', 'tension', 'trust'].forEach(emotion => {
        const val = $(`#edit-init-${emotion}`).value;
        $(`#init-${emotion}-val`).textContent = val;
    });
}

// === キャラクター保存 ===
function saveCharacter() {
    const name = $('#edit-name').value.trim();
    if (!name) {
        alert('名前を入力してください');
        return;
    }

    const charData = {
        name,
        avatar: $('#edit-avatar').value || '🎭',
        age: $('#edit-age').value,
        gender: $('#edit-gender').value,
        personality: $('#edit-personality').value,
        background: $('#edit-background').value,
        speech: $('#edit-speech').value,
        relationship: $('#edit-relationship').value,
        location: $('#edit-location').value,
        time: $('#edit-time').value,
        situation: $('#edit-situation').value,
        initEmotions: {
            affection: parseInt($('#edit-init-affection').value),
            tension: parseInt($('#edit-init-tension').value),
            trust: parseInt($('#edit-init-trust').value)
        }
    };

    const existingIdx = editingCharId ? state.characters.findIndex(c => c.id === editingCharId) : -1;

    if (existingIdx >= 0) {
        charData.id = editingCharId;
        state.characters[existingIdx] = charData;
    } else {
        charData.id = 'char_' + Date.now();
        state.characters.push(charData);
    }

    if (!state.emotions[charData.id]) {
        state.emotions[charData.id] = { ...charData.initEmotions };
    }

    editingCharId = null;

    saveState();
    renderCharacterList();
    selectCharacter(charData.id);
}

// === キャラクター削除 ===
function deleteCharacter() {
    if (!confirm('このキャラクターを削除しますか？\n会話履歴も全て削除されます。')) return;

    const charId = editingCharId;
    state.characters = state.characters.filter(c => c.id !== charId);
    delete state.conversations[charId];
    delete state.emotions[charId];

    if (state.currentCharId === charId) {
        state.currentCharId = null;
    }

    editingCharId = null;

    saveState();
    renderCharacterList();
    showScreen('welcome-screen');
}

function deleteCharacterFromChat() {
    if (!confirm('このキャラクターを削除しますか？\n会話履歴も全て削除されます。')) return;

    const charId = state.currentCharId;
    state.characters = state.characters.filter(c => c.id !== charId);
    delete state.conversations[charId];
    delete state.emotions[charId];
    state.currentCharId = null;

    saveState();
    renderCharacterList();
    showScreen('welcome-screen');
}

// === キャラクター選択 ===
function selectCharacter(charId) {
    state.currentCharId = charId;
    const char = state.characters.find(c => c.id === charId);

    if (!char) return;

    $('#char-avatar').textContent = char.avatar;
    $('#char-name').textContent = char.name;
    $('#char-status').textContent = char.relationship || '';

    const now = new Date();
    const dateStr = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 ${TIME_DISPLAY[char.time] || char.time}`;
    $('#datetime-display').textContent = `📅 ${dateStr}`;
    $('#location-display').textContent = `📍 ${char.location || '不明な場所'}`;
    $('#situation-text').textContent = char.situation || '特に何も起きていない。';

    if (!state.emotions[charId]) {
        state.emotions[charId] = { ...char.initEmotions };
    }
    updateEmotionDisplay();

    renderConversation();

    saveState();
    renderCharacterList();
    showScreen('chat-screen');
}

// === 感情パラメータ表示 ===
function updateEmotionDisplay() {
    const emotions = state.emotions[state.currentCharId] || { affection: 50, tension: 50, trust: 50 };

    ['affection', 'tension', 'trust'].forEach(emotion => {
        const value = emotions[emotion];
        const bar = $(`#bar-${emotion}`);
        const valSpan = $(`#val-${emotion}`);

        bar.style.width = value + '%';
        bar.className = 'bar ' + (value < 30 ? 'low' : value < 70 ? 'medium' : 'high');
        valSpan.textContent = value;
    });
}

// === 会話リセット ===
function resetConversation() {
    if (!confirm('会話履歴をリセットしますか？\n感情パラメータも初期値に戻ります。')) return;

    const char = state.characters.find(c => c.id === state.currentCharId);
    if (char) {
        state.conversations[state.currentCharId] = [];
        state.emotions[state.currentCharId] = { ...char.initEmotions };
        saveState();
        renderConversation();
        updateEmotionDisplay();
    }
}

// === 会話レンダリング（ADV風） ===
function renderConversation() {
    const log = $('#chat-log');
    const messages = state.conversations[state.currentCharId] || [];

    log.innerHTML = '';
    messages.forEach(msg => {
        appendMessage(msg.role, msg.content, msg.inputType, msg.timestamp, false);
    });

    scrollToBottom();
}

function appendMessage(role, content, msgInputType, timestamp, animate = true) {
    const log = $('#chat-log');
    const char = state.characters.find(c => c.id === state.currentCharId);
    const div = document.createElement('div');

    const time = timestamp ? new Date(timestamp).toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' }) : '';

    if (role === 'user') {
        const isAction = msgInputType === 'action';
        const typeLabel = isAction ? '🎬 行動' : '💬 セリフ';
        const typeClass = isAction ? 'action' : 'dialogue';

        div.className = `adv-entry user ${typeClass}`;
        div.innerHTML = `
            <div class="entry-label">${typeLabel}</div>
            <div class="entry-content">${escapeHtml(content)}</div>
            <div class="entry-time">${time}</div>
        `;
        log.appendChild(div);
        scrollToBottom();
    } else {
        const parsed = parseCharacterResponse(content);
        div.className = 'adv-entry character typing';
        div.innerHTML = `
            <div class="char-name">${char?.avatar || '🎭'} ${char?.name || 'キャラクター'}</div>
            <div class="narration"></div>
            <div class="dialogue"></div>
            <div class="entry-time">${time}</div>
        `;
        log.appendChild(div);
        scrollToBottom();

        // タイピングアニメーション
        if (animate && (parsed.narration || parsed.dialogue)) {
            typeWriterEffect(div, parsed.narration, parsed.dialogue);
        } else {
            // アニメーションなしの場合は即座に表示
            div.classList.remove('typing');
            const narrationEl = div.querySelector('.narration');
            const dialogueEl = div.querySelector('.dialogue');
            if (parsed.narration) narrationEl.textContent = parsed.narration;
            if (parsed.dialogue) dialogueEl.textContent = `「${parsed.dialogue}」`;
            if (!parsed.narration) narrationEl.style.display = 'none';
            if (!parsed.dialogue) dialogueEl.style.display = 'none';
        }
    }
}

// タイピングエフェクト
async function typeWriterEffect(container, narration, dialogue) {
    const narrationEl = container.querySelector('.narration');
    const dialogueEl = container.querySelector('.dialogue');
    const speed = 25; // ミリ秒/文字

    // カーソル要素を作成
    const cursor = document.createElement('span');
    cursor.className = 'typing-cursor';

    // 地の文をタイプ
    if (narration) {
        narrationEl.appendChild(cursor);
        await typeText(narrationEl, narration, speed, cursor);
        cursor.remove();
    } else {
        narrationEl.style.display = 'none';
    }

    // セリフをタイプ（「」込みで）
    if (dialogue) {
        dialogueEl.appendChild(cursor);
        const dialogueWithQuotes = `「${dialogue}」`;
        await typeText(dialogueEl, dialogueWithQuotes, speed, cursor);
        cursor.remove();
    } else {
        dialogueEl.style.display = 'none';
    }

    // 完了したらtypingクラスを削除
    container.classList.remove('typing');
}

// テキストを1文字ずつ表示
function typeText(element, text, speed, cursor) {
    return new Promise(resolve => {
        let i = 0;
        const type = () => {
            if (i < text.length) {
                const textNode = document.createTextNode(text.charAt(i));
                element.insertBefore(textNode, cursor);
                i++;
                scrollToBottom();
                setTimeout(type, speed);
            } else {
                resolve();
            }
        };
        type();
    });
}

// タイピングバブルを表示
function showTypingBubble() {
    const log = $('#chat-log');
    const char = state.characters.find(c => c.id === state.currentCharId);

    const bubble = document.createElement('div');
    bubble.className = 'typing-bubble';
    bubble.id = 'typing-bubble';
    bubble.innerHTML = `
        <div class="typing-avatar">${char?.avatar || '🎭'}</div>
        <div class="typing-dots">
            <span></span>
            <span></span>
            <span></span>
        </div>
    `;

    log.appendChild(bubble);
    scrollToBottom();
}

// タイピングバブルを削除
function hideTypingBubble() {
    const bubble = $('#typing-bubble');
    if (bubble) {
        bubble.remove();
    }
}

function parseCharacterResponse(content) {
    const dialogueMatch = content.match(/「([^」]+)」/);

    if (dialogueMatch) {
        const dialogue = dialogueMatch[1];
        const narration = content.replace(/「[^」]+」/g, '').trim();
        return { narration, dialogue };
    }

    return { narration: content, dialogue: '' };
}

function scrollToBottom() {
    const log = $('#chat-log');
    log.scrollTop = log.scrollHeight;
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// === 入力タイプの自動判別 ===
function detectInputType(message) {
    // 「」で囲まれている場合はセリフ
    if (/^「.+」$/.test(message.trim())) {
        return 'dialogue';
    }

    // 行動を示すパターン
    const actionPatterns = [
        /^[\*\*].+[\*\*]$/, // **行動**
        /する$/,
        /した$/,
        /く$/,    // 歩く、見つめる など
        /る$/,    // 見る、触る など（曖昧だが）
        /を.+(する|した|見る|触る|渡す|取る)/,
        /に.+(近づく|向かう|座る|立つ)/,
        /^.+(しながら|しつつ)/,
    ];

    // セリフを示すパターン  
    const dialoguePatterns = [
        /^「/,    // 「で始まる
        /」$/,    // 」で終わる
        /[\?？\!！]$/,  // 疑問符・感嘆符で終わる（話しかけている可能性）
        /^(おはよう|こんにちは|こんばんは|ありがとう|ごめん|すみません|ねえ|あの|えっと)/i,
    ];

    // セリフパターンにマッチするか
    for (const pattern of dialoguePatterns) {
        if (pattern.test(message)) {
            return 'dialogue';
        }
    }

    // 行動パターンにマッチするか
    for (const pattern of actionPatterns) {
        if (pattern.test(message)) {
            return 'action';
        }
    }

    // デフォルトはセリフ（会話が主なので）
    return 'dialogue';
}

// === メッセージ送信 ===
async function sendMessage() {
    const input = $('#user-input');
    const message = input.value.trim();

    if (!message || !state.currentCharId) return;

    const char = state.characters.find(c => c.id === state.currentCharId);
    if (!char) return;

    // 入力タイプを自動判別
    const detectedType = detectInputType(message);

    const timestamp = Date.now();
    if (!state.conversations[state.currentCharId]) {
        state.conversations[state.currentCharId] = [];
    }

    state.conversations[state.currentCharId].push({
        role: 'user',
        content: message,
        inputType: detectedType,
        timestamp
    });

    appendMessage('user', message, detectedType, timestamp);
    input.value = '';
    $('#btn-send').disabled = true;
    input.style.height = 'auto';

    // タイピングバブル表示
    showTypingBubble();

    await generateResponse(char, message, detectedType);
}

// === AI応答生成 ===
async function generateResponse(char, userMessage, userInputType) {
    try {
        const emotions = state.emotions[state.currentCharId];
        const history = state.conversations[state.currentCharId] || [];

        // 直近の会話履歴（最新のユーザー入力は除く）
        const recentHistory = history.slice(-7, -1);
        const historyText = recentHistory.map(m => {
            if (m.role === 'user') {
                if (m.inputType === 'action') {
                    return `[あなたの行動] ${m.content}`;
                }
                return `[あなた] 「${m.content}」`;
            }
            return `[${char.name}] ${m.content}`;
        }).join('\n\n');

        const prompt = buildPrompt(char, emotions, historyText, userMessage, userInputType);

        const response = await fetch(getApiUrl(), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: {
                    temperature: 0.8,
                    maxOutputTokens: 2048,
                    topP: 0.9,
                    topK: 40
                }
            })
        });

        const data = await response.json();

        // タイピングバブル削除
        hideTypingBubble();

        if (!response.ok) {
            const errorMsg = data.error?.message || `HTTP ${response.status}`;
            throw new Error(errorMsg);
        }

        let aiResponse = '';
        if (data.candidates && data.candidates.length > 0) {
            const candidate = data.candidates[0];
            if (candidate.content && candidate.content.parts) {
                aiResponse = candidate.content.parts.map(p => p.text || '').join('');
            }
        }

        if (!aiResponse) {
            throw new Error('Empty response');
        }

        const { cleanResponse, emotionChanges } = extractEmotionChanges(aiResponse);

        if (emotionChanges) {
            updateEmotions(emotionChanges);
        }

        const timestamp = Date.now();
        state.conversations[state.currentCharId].push({
            role: 'character',
            content: cleanResponse,
            timestamp
        });

        appendMessage('character', cleanResponse, null, timestamp);
        saveState();

    } catch (error) {
        hideTypingBubble();
        console.error('AI Response Error:', error);
        appendMessage('character', `（エラーが発生しました: ${error.message}）`, null, Date.now());

        const history = state.conversations[state.currentCharId];
        if (history && history.length > 0 && history[history.length - 1].role === 'user') {
            history.pop();
            saveState();
        }
    }
}

function buildPrompt(char, emotions, historyText, userMessage, userInputType) {
    const emotionLevel = (val) => val < 30 ? '低' : val > 70 ? '高' : '中';
    const inputTypeDesc = userInputType === 'action' ? '行動' : 'セリフ';

    // 感情に応じた態度のヒント
    let moodHint = '';
    if (emotions.affection >= 70) moodHint = '（好意的で親しみを込めて）';
    else if (emotions.affection <= 30) moodHint = '（よそよそしく）';
    if (emotions.tension >= 70) moodHint += '（テンション高め）';
    else if (emotions.tension <= 30) moodHint += '（落ち着いた様子）';

    return `[${char.name}を演じろ]${moodHint}
・${char.age || '?'}、${char.personality}
・口調: ${char.speech}
・関係: ${char.relationship}

[今の場面] ${char.location}。${char.situation}

[好感${emotions.affection}/機嫌${emotions.tension}/信頼${emotions.trust}]

${historyText ? `${historyText}\n\n` : ''}相手の${inputTypeDesc}: ${userMessage}

【必須】
1. 地の文=1文のみ(動作か表情)
2. セリフ=口調通りに自然な会話。長い説明NG
3. 「知ってる？」「〜なんだよ」等の解説禁止
4. 末尾: [感情: 好感度+X, テンション+Y, 信頼度+Z]

例: 少し驚いた顔で振り返る。「えっ、もう来てたの？えへへ、ちょっとびっくりした〜」`;
}

function extractEmotionChanges(response) {
    const patterns = [
        /\[感情変化?[：:]\s*好感度([+-]?\d+)[,、]\s*テンション([+-]?\d+)[,、]\s*信頼度([+-]?\d+)\]/,
        /\[感情[：:]\s*好感度([+-]?\d+)[,、]\s*テンション([+-]?\d+)[,、]\s*信頼度([+-]?\d+)\]/,
        /\[好感度([+-]?\d+)[,、\s]+テンション([+-]?\d+)[,、\s]+信頼度([+-]?\d+)\]/
    ];

    let match = null;
    let cleanResponse = response;

    for (const regex of patterns) {
        match = response.match(regex);
        if (match) {
            cleanResponse = response.replace(regex, '').trim();
            break;
        }
    }

    let emotionChanges = null;

    if (match) {
        emotionChanges = {
            affection: parseInt(match[1]) || 0,
            tension: parseInt(match[2]) || 0,
            trust: parseInt(match[3]) || 0
        };
    }

    return { cleanResponse, emotionChanges };
}

function updateEmotions(changes) {
    const emotions = state.emotions[state.currentCharId];

    ['affection', 'tension', 'trust'].forEach(emotion => {
        emotions[emotion] = Math.max(0, Math.min(100, emotions[emotion] + (changes[emotion] || 0)));
    });

    updateEmotionDisplay();
}

// === 起動 ===
document.addEventListener('DOMContentLoaded', init);
