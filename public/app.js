async function load(){
  const r = await fetch('/api/tasks'); const tasks = await r.json();
  const ul = document.getElementById('list'); ul.innerHTML='';
  tasks.forEach(t=>{
    const li = document.createElement('li');
    li.innerHTML = `<input type="checkbox" ${t.done?'checked':''} data-id="${t.id}"> <span>${escape(t.title)}</span> <button data-del="${t.id}">Del</button>`;
    ul.appendChild(li);
  });
}
function escape(s){ return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'); }

document.getElementById('f').onsubmit = async (e)=>{
  e.preventDefault();
  const v = document.getElementById('t').value.trim();
  if (!v) return;
  await fetch('/api/tasks',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({title:v})});
  document.getElementById('t').value='';
  await load();
};

document.getElementById('list').onclick = async (e)=>{
  if (e.target.dataset.id && e.target.type==='checkbox'){
    const id = e.target.dataset.id;
    const done = e.target.checked;
    await fetch('/api/tasks/'+id,{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify({done})});
    await load();
  }
  if (e.target.dataset.del){
    await fetch('/api/tasks/'+e.target.dataset.del,{method:'DELETE'});
    await load();
  }
};

load();
