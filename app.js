const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const list = document.getElementById('todo-list');
const remaining = document.getElementById('remaining');
const copyBtn = document.getElementById('copy-btn');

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

// 할 일 목록을 텍스트로 만들어 클립보드에 복사
async function copyTodos() {
  if (todos.length === 0) {
    alert('복사할 할 일이 없습니다.');
    return;
  }
  const textToCopy = todos
    .map((t) => `${t.done ? '[x]' : '[ ]'} ${t.text}`)
    .join('\n');

  try {
    await navigator.clipboard.writeText(textToCopy);
  } catch {
    // clipboard API를 쓸 수 없는 환경을 위한 대체 방법
    const ta = document.createElement('textarea');
    ta.value = textToCopy;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }

  copyBtn.textContent = '복사됨!';
  setTimeout(() => (copyBtn.textContent = '목록 복사'), 1500);
}

copyBtn.addEventListener('click', copyTodos);

render();
