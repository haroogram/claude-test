const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const list = document.getElementById('todo-list');
const remaining = document.getElementById('remaining');
const copyBtn = document.getElementById('copy-btn');
const copyLabel = copyBtn.textContent; // 복사 후 되돌릴 원래 라벨 (index.html 값 재사용)

// localStorage에서 저장된 목록 불러오기
let todos = JSON.parse(localStorage.getItem('todos') || '[]');

function save() {
  localStorage.setItem('todos', JSON.stringify(todos));
}

function render() {
  list.innerHTML = '';
  todos.forEach((todo) => {
    const li = document.createElement('li');
    if (todo.done) li.classList.add('done');

    const check = document.createElement('input');
    check.type = 'checkbox';
    check.checked = todo.done;
    check.addEventListener('change', () => {
      todo.done = check.checked;
      save();
      render();
    });

    const text = document.createElement('span');
    text.textContent = todo.text;

    const del = document.createElement('button');
    del.className = 'delete';
    del.textContent = '삭제';
    del.addEventListener('click', () => {
      todos = todos.filter((t) => t.id !== todo.id);
      save();
      render();
    });

    li.append(check, text, del);
    list.appendChild(li);
  });

  const left = todos.filter((t) => !t.done).length;
  remaining.textContent = `남은 할 일: ${left}개`;
  copyBtn.disabled = todos.length === 0;
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  todos.push({ id: Date.now(), text, done: false });
  input.value = '';
  save();
  render();
});

// clipboard API를 쓸 수 없는 환경을 위한 대체 복사. 성공 여부를 반환한다.
function legacyCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  document.body.appendChild(ta);
  try {
    ta.select();
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    ta.remove(); // 성공/실패와 관계없이 항상 제거
  }
}

// 복사 결과를 버튼 라벨로 잠시 보여 주고 원래 라벨로 되돌린다
let resetTimer;
function showCopyResult(message) {
  clearTimeout(resetTimer); // 연속 클릭 시 이전 타이머가 라벨을 일찍 되돌리지 않도록
  copyBtn.textContent = message;
  resetTimer = setTimeout(() => (copyBtn.textContent = copyLabel), 1500);
}

// 할 일 목록을 텍스트로 만들어 클립보드에 복사
async function copyTodos() {
  const textToCopy = todos
    .map((t) => `${t.done ? '[x]' : '[ ]'} ${t.text}`)
    .join('\n');

  let ok;
  try {
    await navigator.clipboard.writeText(textToCopy);
    ok = true;
  } catch {
    ok = legacyCopy(textToCopy);
  }

  showCopyResult(ok ? '복사됨!' : '복사 실패');
}

copyBtn.addEventListener('click', copyTodos);

render();
