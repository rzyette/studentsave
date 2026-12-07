/* StudentSave: runs only in the browser. Nothing is sent to a server or saved. */

function euro(value) {
    return '€' + Math.abs(value).toLocaleString('en-IE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/* ---------- Budget calculator ---------- */
const budgetForm = document.getElementById('budget-form');
if (budgetForm) {
    budgetForm.addEventListener('submit', function (event) {
        event.preventDefault();
        const pay = parseFloat(document.getElementById('income').value);
        const error = document.getElementById('form-error');
        if (isNaN(pay) || pay < 0) {
            error.hidden = false;
            document.getElementById('income').focus();
            return;
        }
        error.hidden = true;

        const frequency = document.getElementById('frequency').value;
        const monthlyIncome = frequency === 'week' ? pay * 52 / 12 : pay;
        let costs = 0;
        document.querySelectorAll('.cost').forEach(function (input) {
            const value = parseFloat(input.value);
            if (!isNaN(value) && value > 0) { costs += value; }
        });
        const left = monthlyIncome - costs;

        const panel = document.getElementById('result-panel');
        const heading = document.getElementById('result-heading');
        const number = document.getElementById('result-number');
        const message = document.getElementById('result-message');
        const cta = document.getElementById('support-cta');

        document.getElementById('b-income').textContent = euro(monthlyIncome);
        document.getElementById('b-costs').textContent = '− ' + euro(costs);
        document.getElementById('b-left').textContent = (left < 0 ? '− ' : '') + euro(left);
        document.getElementById('result-breakdown').hidden = false;

        if (left < 0) {
            panel.classList.add('is-short');
            heading.textContent = 'You’re short this month';
            number.textContent = euro(left) + ' short';
            message.textContent = 'This happens to a lot of students. There is support that might help you cover the gap.';
            cta.hidden = false;
        } else {
            panel.classList.remove('is-short');
            heading.textContent = 'Money left this month';
            number.textContent = euro(left);
            message.textContent = frequency === 'week'
                ? 'Your weekly pay has been turned into a monthly figure (× 52 ÷ 12).'
                : 'Based on the figures you entered.';
            cta.hidden = true;
        }
    });
}

/* ---------- Support finder ---------- */
const finder = document.getElementById('finder');
if (finder) {
    const questions = [
        { key: 'susi', text: 'Do you get a SUSI grant?',
          options: [['yes', 'Yes'], ['no', 'No'], ['unsure', 'Not sure']] },
        { key: 'mode', text: 'Are you studying full-time or part-time?',
          options: [['full', 'Full-time'], ['part', 'Part-time'], ['unsure', 'Not sure']] },
        { key: 'home', text: 'Where are you from?',
          options: [['eu', 'Ireland, the UK, the EU/EEA or Switzerland'], ['intl', 'Somewhere else'], ['unsure', 'Not sure']] }
    ];
    const answers = {};
    let step = 0;

    const questionEl = document.getElementById('finder-question');
    const choicesEl = document.getElementById('finder-choices');
    const progressEl = document.getElementById('finder-progress');
    const fillEl = document.getElementById('progress-fill');
    const backEl = document.getElementById('finder-back');
    const bodyEl = document.getElementById('finder-body');
    const doneEl = document.getElementById('finder-done');
    const titleEl = document.getElementById('results-title');
    const cards = document.querySelectorAll('.listing-card[data-id]');

    function showQuestion() {
        const q = questions[step];
        progressEl.textContent = 'Question ' + (step + 1) + ' of ' + questions.length;
        fillEl.style.width = ((step + 1) / questions.length * 100) + '%';
        questionEl.textContent = q.text;
        choicesEl.innerHTML = '';
        q.options.forEach(function (option) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'choice' + (option[0] === 'unsure' ? ' unsure' : '');
            button.textContent = option[1];
            button.addEventListener('click', function () {
                answers[q.key] = option[0];
                step += 1;
                if (step < questions.length) { showQuestion(); } else { showResults(); }
            });
            choicesEl.appendChild(button);
        });
        backEl.hidden = step === 0;
        bodyEl.hidden = false;
        doneEl.hidden = true;
    }

    function isShown(id) {
        const intl = answers.home === 'intl';
        if (id === 'susi') { return !intl && answers.susi !== 'yes'; }
        if (id === 'saf') { return !intl; }
        if (id === 'intl') { return intl; }
        return true;
    }

    function noteFor(id) {
        if (id === 'susi' && answers.mode === 'part') {
            return 'You said you study part-time: SUSI support for part-time students is limited, so check what applies to your course.';
        }
        if (id === 'susi' && answers.susi === 'unsure') {
            return 'Not sure if you have SUSI? Check your SUSI account or ask your access office.';
        }
        if (id === 'saf' && answers.susi === 'yes') {
            return 'You can apply for the SAF as well as getting SUSI.';
        }
        if (id === 'saf' && answers.home === 'unsure') {
            return 'The SAF is not open to international students. Your access office can confirm whether you can apply.';
        }
        return '';
    }

    function showResults() {
        let count = 0;
        cards.forEach(function (card) {
            const shown = isShown(card.dataset.id);
            card.hidden = !shown;
            const note = card.querySelector('[data-note]');
            const text = noteFor(card.dataset.id);
            note.textContent = text;
            note.hidden = !text;
            if (shown) { count += 1; }
        });
        progressEl.textContent = 'Done';
        fillEl.style.width = '100%';
        titleEl.textContent = count + ' supports you might get';
        document.getElementById('finder-summary').textContent =
            'Based on your answers, these are the supports worth checking. Always confirm on the official page before you apply.';
        bodyEl.hidden = true;
        doneEl.hidden = false;
    }

    function showAll() {
        cards.forEach(function (card) {
            card.hidden = card.dataset.id === 'intl';
            card.querySelector('[data-note]').hidden = true;
        });
        titleEl.textContent = 'All supports';
    }

    backEl.addEventListener('click', function () { step -= 1; showQuestion(); });
    document.getElementById('finder-restart').addEventListener('click', function () {
        step = 0; showAll(); showQuestion();
    });
    document.getElementById('finder-showall').addEventListener('click', showAll);

    document.querySelectorAll('[data-note]').forEach(function (n) { n.hidden = true; });
    showQuestion();
}

/* ---------- Discount filters ---------- */
const chips = document.querySelectorAll('.chip');
if (chips.length) {
    const discountCards = document.querySelectorAll('.discount-card');
    chips.forEach(function (chip) {
        chip.addEventListener('click', function () {
            const filter = chip.dataset.filter;
            chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
            discountCards.forEach(function (card) {
                const tag = card.querySelector('.category-tag').textContent.trim();
                card.hidden = filter !== 'all' && tag !== filter;
            });
        });
    });
}
