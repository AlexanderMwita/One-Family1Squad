import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getDatabase, ref, push, set, onValue, remove, onChildAdded } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-database.js";
import { getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";

const firebaseConfig = { 
    apiKey: "AIzaSyAkNPcAd31DY-uprjdVvN72dsBs60QpVgg",
    authDomain: "onefamily-7dfeb.firebaseapp.com",
    databaseURL: "https://onefamily-7dfeb-default-rtdb.firebaseio.com",
    projectId: "onefamily-7dfeb",
    storageBucket: "onefamily-7dfeb.firebasestorage.app",
    messagingSenderId: "690649907453",
    appId: "1:690649907453:web:46d51cd1b893bc34e63e94"
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

let selectedReply = null;

window.ingiaNaGoogle = () => signInWithPopup(auth, provider);
window.toggleMenu = () => {
    const s = document.getElementById('members-sidebar');
    s.style.left = s.style.left === "0px" ? "-300px" : "0px";
};

window.toggleExpand = (cardId) => {
    const card = document.getElementById(cardId);
    card.classList.toggle('expanded');
    const btn = card.querySelector('.expand-btn');
    if (card.classList.contains('expanded')) {
        btn.innerHTML = "✖";
        document.body.style.overflow = "hidden";
        if(cardId === 'card-chat') document.getElementById('chat-box').style.height = "70vh";
    } else {
        btn.innerHTML = "⛶";
        document.body.style.overflow = "auto";
        if(cardId === 'card-chat') document.getElementById('chat-box').style.height = "300px";
    }
};

window.prepareReply = (sender, message) => {
    selectedReply = { sender: sender, message: message };
    document.getElementById('reply-preview-area').style.display = 'block';
    document.getElementById('reply-to-user').innerText = "Unamjibu: " + sender;
    document.getElementById('reply-to-text').innerText = message.substring(0, 40) + "...";
};

window.cancelReply = () => {
    selectedReply = null;
    document.getElementById('reply-preview-area').style.display = 'none';
};

onAuthStateChanged(auth, (user) => {
    if (user) {
        document.getElementById('auth-container').style.display = 'none';
        document.getElementById('main-app').style.display = 'block';
        anzishaKazi(user);
    }
});

function anzishaKazi(user) {
    set(ref(database, 'members/' + user.uid), { n: user.displayName, p: user.photoURL });
    onValue(ref(database, 'members'), (s) => {
        const list = document.getElementById('members-list');
        list.innerHTML = "";
        Object.values(s.val() || {}).forEach(m => {
            list.innerHTML += `<div class="member-row"><img src="${m.p}" class="member-img"><span>${m.n}</span></div>`;
        });
    });

    onValue(ref(database, 'kalenda'), (s) => {
        const tbody = document.getElementById('calendar-table-body');
        tbody.innerHTML = "";
        const leo = new Date().toISOString().split('T')[0];
        Object.entries(s.val() || {}).forEach(([key, v]) => {
            if (v.tarehe < leo) remove(ref(database, 'kalenda/' + key));
            else tbody.innerHTML += `<tr><td>${v.jina}</td><td>${v.tarehe}</td><td>${v.aliyeongeza}</td></tr>`;
        });
    });

    window.hifadhiTukio = () => {
        const t = document.getElementById('event-title').value;
        const d = document.getElementById('event-date').value;
        if(t && d) {
            push(ref(database, 'kalenda'), { jina: t, tarehe: d, aliyeongeza: user.displayName });
            set(ref(database, 'announcement'), { msg: t, expire: Date.now() + (3*24*60*60*1000) });
            document.getElementById('event-title').value = ""; document.getElementById('event-date').value = "";
        }
    };

    onValue(ref(database, 'announcement'), (s) => {
        const data = s.val();
        const div = document.getElementById('announcement-section');
        if (data && data.expire > Date.now()) {
            div.style.display = "block";
            document.getElementById('ann-text').innerText = data.msg;
        } else div.style.display = "none";
    });

    onValue(ref(database, 'salio'), (s) => {
        document.getElementById('salio-namba').innerText = "Tsh " + (s.val() || 0).toLocaleString();
    });
    window.hifadhiTaarifa = () => {
        const k = document.getElementById('kiasi').value;
        if(k) { set(ref(database, 'salio'), parseInt(k)); document.getElementById('kiasi').value = ""; }
    };

    window.tumaUjumbe = () => {
        const inp = document.getElementById('chat-input');
        if(inp.value.trim() !== "") {
            const mData = { n: user.displayName, m: inp.value };
            if(selectedReply) mData.replyTo = selectedReply;
            push(ref(database, 'ujumbe'), mData);
            inp.value = ""; cancelReply();
        }
    };

    onChildAdded(ref(database, 'ujumbe'), (s) => {
        const d = s.val();
        const box = document.getElementById('chat-box');
        let rHTML = d.replyTo ? `<div class="reply-container"><strong>${d.replyTo.sender}</strong>: ${d.replyTo.message}</div>` : "";
        box.innerHTML += `<div class="message-item" onclick="prepareReply('${d.n}', '${d.m}')">${rHTML}<strong>${d.n}</strong>: ${d.m}</div>`;
        box.scrollTop = box.scrollHeight;
    });
}