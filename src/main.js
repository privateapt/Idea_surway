import { initializeApp } from "firebase/app";
import { getFirestore, collection, doc, setDoc, updateDoc, serverTimestamp, addDoc } from "firebase/firestore";
import { getAuth, signInAnonymously } from "firebase/auth";
import firebaseConfig from './config.js';

let db;
let surveySessionId = null;

const initializeSurveySession = async () => {
    try {
        const docRef = await addDoc(collection(db, "ideaSurveys"), {
            startedAt: serverTimestamp(),
            status: 'in-progress',
            responses: {}
        });
        surveySessionId = docRef.id;
        // Survey session initialized
    } catch (error) {
        console.error("Could not initialize survey session:", error);
    }
};

const initializeFirebase = async () => {
    try {
        const app = initializeApp(firebaseConfig);
        db = getFirestore(app);
        const auth = getAuth(app);

        await signInAnonymously(auth);
        await initializeSurveySession();
        return true;
    } catch (error) {
        console.error("Firebase initialization failed:", error);
        return false;
    }
};

const questions = {
    en: [
        "How to best describe you (Student, teacher, university student, or any)?",
        "How did you get to know about ApilageAI?",
        "Are you using the ApilageAI website, app, or both?",
        "How long have you been using ApilageAI?",
        "What are the features you have used (image generation, response, mindmap, quiz game)?",
        "Are you happy about Sinhala responses and Sinhala language handling?",
        "Do you see any errors in the app UI or basic functions (like chat, image upload, or mindmaps)?",
        "What other AI platforms do you mostly use (ChatGPT, Gemini, or DeepSeek)?",
        "If you are using AI for studies, which subjects are you using it for (Maths, Physics, Tech, etc.)?",
        "What major improvements do you think we should add?",
        "Suggest a feature you would like us to add in the future.",
        "If someone asked you to rate ApilageAI out of 10, what rating would you choose?"
    ],
    si: [
        "ඔබව හොඳින් විස්තර කරන විදිහ කුමක්ද? (ශිෂ්‍ය, ගුරු, විශ්වවිද්‍යාල ශිෂ්‍ය, හෝ වෙනත්)",
        "ඔබ ApilageAI ගැන දැනගත්තේ කෙසේද?",
        "ඔබ භාවිතා කරන්නේ ApilageAI වෙබ් අඩවියද, යෙදුමද, නැත්නම් දෙකමද?",
        "ඔබට ApilageAI භාවිතා කරන්නේ කොපමණ කල් සිටද?",
        "ඔබ භාවිතා කළ විශේෂාංග මොනවාද? (Image genaration, Ai Chat, MindMap, Quiz Game)",
        "Apilageai සිංහල පිළිතුරු සහ සිංහල භාෂා කළමනාකරණය පිළිබඳ ඔබ සතුටුද?",
        "යෙදුමේ පෙනුම හෝ මූලික ක්‍රියාකාරීත්වයන් (උදාහරණයක් ලෙස Chat එකේ, රූප upload කීරීම, Image Generation) පිළිබඳ දෝෂ දක්නට ලැබෙනවාද?",
        "ඔබ බහුලව භාවිතා කරන වෙනත් AI වේදිකා මොනවාද? (ChatGPT, Gemini, හෝ DeepSeek)",
        "ඔබ අධ්‍යයනය සඳහා AI භාවිතා කරන්නේ නම්, එය මොන විෂයයන් සඳහාද? (ගණිතය, භෞතික විද්‍යාව, තාක්ෂණය ආදී)",
        "ඔයා නිකන් හිතන විදිහට අපි දැනට තියන featues වලට එක් කළ යුතු ප්‍රධාන Updates මොනවාද?",
        "ඔයා අපිලගේ AI එකේ developer කෙනෙක්නම් ඔයා ඇඩ් කරන feature එකක් යෝජනා කරන්න.",
        "යමෙක් ඔබගෙන් ApilageAI ගැන 10/ rate කරන්න කියනවානම්, ඔබ තෝරා ගන්නේ කුමන අගයද? (9,8,..2,1) "
    ]
};

const translations = {
    en: { ok: "OK", pressEnter: "press Enter ↵", skip: "Skip", thankYouTitle: "Thank You!", thankYouMessage: "Your ideas have been submitted successfully." },
    si: { ok: "හරි", pressEnter: "Enter යතුර ඔබන්න ↵", skip: "මඟහරින්න", thankYouTitle: "ස්තූතියි!", thankYouMessage: "ඔබගේ අදහස් සාර්ථකව ඉදිරිපත් කරන ලදී." }
};

let currentLang = 'si';
let currentSlide = 0;
const totalSlides = questions.en.length;
const answers = new Array(totalSlides).fill("");
const surveyContainer = document.getElementById('survey-container');
const progressBar = document.getElementById('progress-bar');
const prevButton = document.getElementById('prev-button');
const nextButton = document.getElementById('next-button');
const skipButton = document.getElementById('skip-button');
const thankYouSlide = document.getElementById('thank-you-slide');

const typeWriter = (element, text, i = 0) => {
    if (!element) return;
    if (i === 0) { element.innerHTML = ""; }
    if (i < text.length) {
        element.innerHTML += text.charAt(i);
        setTimeout(() => typeWriter(element, text, i + 1), 30);
    }
};

const renderSlides = () => {
    surveyContainer.innerHTML = '';
    questions[currentLang].forEach((q, index) => {
        const slide = document.createElement('div');
        slide.className = 'slide';
        slide.id = `slide-${index}`;
        slide.innerHTML = `
            <div class="slide-content">
                <div class="question-number">${index + 1} →</div>
                <div style="width: 100%;">
                    <h2 class="question-text"></h2>
                    <div class="input-wrapper">
                       <input type="text" class="answer-input" placeholder="${currentLang === 'si' ? 'ඔබේ පිළිතුර මෙතන ලියන්න...' : 'Type your answer here...'}" value="${answers[index] || ''}" data-index="${index}">
                    </div>
                    <div class="button-wrapper">
                        <button class="ok-button">${translations[currentLang].ok}</button>
                        <span class="press-enter">${translations[currentLang].pressEnter}</span>
                    </div>
                </div>
            </div>
        `;
        surveyContainer.appendChild(slide);
    });
    surveyContainer.appendChild(thankYouSlide);
};

const updateUIForLanguage = () => {
    renderSlides();
    document.documentElement.lang = currentLang;
    document.getElementById('lang-en').classList.toggle('active', currentLang === 'en');
    document.getElementById('lang-si').classList.toggle('active', currentLang === 'si');
    skipButton.textContent = translations[currentLang].skip;
    document.getElementById('thank-you-title').textContent = translations[currentLang].thankYouTitle;
    document.getElementById('thank-you-message').textContent = translations[currentLang].thankYouMessage;
    goToSlide(currentSlide);
};

const goToSlide = (slideIndex) => {
    if (slideIndex < 0 || slideIndex > totalSlides) return;
    currentSlide = slideIndex;

    document.querySelectorAll('.slide').forEach(slide => slide.classList.remove('active'));

    const activeSlide = document.getElementById(currentSlide === totalSlides ? 'thank-you-slide' : `slide-${currentSlide}`);
    if (activeSlide) {
        activeSlide.classList.add('active');
        if (currentSlide < totalSlides) {
            const questionTextElement = activeSlide.querySelector('.question-text');
            typeWriter(questionTextElement, questions[currentLang][currentSlide]);
            setTimeout(() => {
                 const input = activeSlide.querySelector('input');
                 if(input) input.focus();
            }, 100);
        } else {
             document.getElementById('thank-you-title').classList.add('fade-in');
             document.getElementById('thank-you-message').classList.add('fade-in');
             document.getElementById('thank-you-message').style.animationDelay = '0.5s';
        }
    }

    updateProgressBar();
    updateNavButtons();
};

const updateProgressBar = () => {
    const progress = (currentSlide / totalSlides) * 100;
    progressBar.style.width = `${progress}%`;
};

const updateNavButtons = () => {
    prevButton.style.display = currentSlide === 0 ? 'none' : 'flex';
    nextButton.style.display = currentSlide >= totalSlides ? 'none' : 'flex';
    skipButton.style.display = currentSlide >= totalSlides ? 'none' : 'block';
};

const updateFirebaseResponse = async (questionIndex, answer) => {
    if (!surveySessionId) {
        console.error("No active survey session ID.");
        return;
    }
    try {
        const docRef = doc(db, "ideaSurveys", surveySessionId);
        const responseKey = `responses.${questionIndex}`;
        await updateDoc(docRef, {
            [responseKey]: {
                question_en: questions.en[questionIndex],
                question_si: questions.si[questionIndex],
                answer: answer || "skipped"
            }
        });
        // Response saved
    } catch (error) {
        console.error("Failed to save response:", error);
    }
};

const finalizeSurvey = async () => {
    if (!surveySessionId) return;
     progressBar.style.width = `100%`;
    try {
         const docRef = doc(db, "ideaSurveys", surveySessionId);
         await updateDoc(docRef, {
            status: 'completed',
            completedAt: serverTimestamp()
         });
        // Survey completed
    } catch (error) {
         console.error("Failed to finalize survey:", error);
    }
};

const submitAndNext = () => {
    if (currentSlide >= totalSlides) return;
    const input = document.querySelector(`#slide-${currentSlide} input`);
    const answer = input ? input.value : "";
    answers[currentSlide] = answer;

    updateFirebaseResponse(currentSlide, answer);

    if (currentSlide === totalSlides - 1) {
        finalizeSurvey();
    }
    goToSlide(currentSlide + 1);
};

const init = async () => {
    const firebaseInitialized = await initializeFirebase();
    if (!firebaseInitialized) {
        const surveyContainer = document.getElementById('survey-container');
        surveyContainer.innerHTML = `
            <div class="slide active" style="text-align: center;">
                <div class="slide-content" style="flex-direction: column; align-items: center;">
                    <h1 style="font-size: 1.5rem; color: #ef4444;">Connection Error</h1>
                    <p style="color: #fca5a5;">Unable to connect to the database. Please check your configuration.</p>
                </div>
            </div>`;
        // Hide loading spinner
        const spinner = document.getElementById('loading-spinner');
        if (spinner) spinner.classList.add('hidden');
        return;
    }

    surveyContainer.addEventListener('click', e => {
        if (e.target.classList.contains('ok-button')) submitAndNext();
    });
    surveyContainer.addEventListener('input', e => {
        if (e.target.classList.contains('answer-input')) {
            answers[e.target.dataset.index] = e.target.value;
        }
    });
    surveyContainer.addEventListener('keydown', e => {
        if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
            e.preventDefault();
            submitAndNext();
        }
    });

    nextButton.addEventListener('click', () => { if(currentSlide < totalSlides) goToSlide(currentSlide + 1) });
    prevButton.addEventListener('click', () => { if(currentSlide > 0) goToSlide(currentSlide - 1) });
    skipButton.addEventListener('click', submitAndNext);

    document.getElementById('lang-en').addEventListener('click', () => {
        if (currentLang !== 'en') { currentLang = 'en'; updateUIForLanguage(); }
    });
    document.getElementById('lang-si').addEventListener('click', () => {
        if (currentLang !== 'si') { currentLang = 'si'; updateUIForLanguage(); }
    });

    document.addEventListener('keydown', e => {
        if (e.target.tagName === 'INPUT') return;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
             if(currentSlide < totalSlides) goToSlide(currentSlide + 1);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
             if(currentSlide > 0) goToSlide(currentSlide - 1);
        }
    });

    // Initial setup
    updateUIForLanguage();

    // Hide loading spinner after everything is ready
    setTimeout(() => {
        const spinner = document.getElementById('loading-spinner');
        if (spinner) spinner.classList.add('hidden');
    }, 500);
};

init();
