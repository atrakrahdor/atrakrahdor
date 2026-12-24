/* Atrak: personalized student welcome and Persian voice greeting. */
(function () {
    'use strict';

    function getStudentDisplayName() {
        try {
            if (typeof window.getStudentSession !== 'function') return '';
            var session = window.getStudentSession();
            if (!session) return '';
            return String(session.fullName || session.username || '').trim();
        } catch (error) {
            return '';
        }
    }

    function getStudentFirstName() {
        var fullName = getStudentDisplayName();
        return fullName ? fullName.split(/\s+/)[0] : 'دانش‌آموز';
    }

    window.renderAtrakStudentWelcome = function renderAtrakStudentWelcome() {
        var panel = document.getElementById('atrakStudentWelcome');
        if (!panel) return;

        var isLoggedIn = typeof window.isStudentLoggedIn === 'function' && window.isStudentLoggedIn();
        var fullName = getStudentDisplayName();
        if (!isLoggedIn || !fullName) {
            panel.hidden = true;
            return;
        }

        var firstName = getStudentFirstName();
        var title = document.getElementById('atrakStudentWelcomeTitle');
        var caption = document.getElementById('atrakStudentWelcomeCaption');
        var speakButton = document.getElementById('atrakStudentWelcomeSpeak');

        if (title) title.textContent = 'سلام ' + firstName + ' 👋';
        if (caption) caption.textContent = 'به فضای آموزشی اختصاصی اترک خوش آمدی؛ آماده‌ای یادگیری را ادامه بدهی؟';
        if (speakButton) {
            speakButton.hidden = !(window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function');
        }
        panel.hidden = false;
    };

    window.speakAtrakStudentWelcome = function speakAtrakStudentWelcome() {
        var fullName = getStudentDisplayName();
        if (!fullName) return false;
        if (!window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== 'function') return false;

        var firstName = fullName.split(/\s+/)[0];
        var utterance;
        try {
            utterance = new window.SpeechSynthesisUtterance(
                'سلام ' + firstName + '. به سامانه آموزشی اترک خوش آمدی.'
            );
            utterance.lang = 'fa-IR';
            utterance.rate = 0.9;
            utterance.pitch = 1;
            utterance.volume = 1;

            var voices = window.speechSynthesis.getVoices();
            var persianVoice = voices.find(function (voice) {
                return /^fa(?:-|_|$)/i.test(String(voice.lang || '')) || /persian|فارسی/i.test(String(voice.name || ''));
            });
            if (persianVoice) utterance.voice = persianVoice;

            window.speechSynthesis.cancel();
            window.speechSynthesis.speak(utterance);
            return true;
        } catch (error) {
            console.warn('Atrak student welcome speech could not start:', error);
            return false;
        }
    };
})();
