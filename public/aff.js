(async()=>{
  function toText(el){
    const c=el.cloneNode(true);
    c.querySelectorAll('script,style,nav,header,footer,iframe,form,button,select,textarea,.adsbygoogle').forEach(e=>e.remove());
    c.querySelectorAll('br').forEach(e=>e.replaceWith('\n'));
    c.querySelectorAll('p,div,li,h1,h2,h3,h4,tr').forEach(e=>e.appendChild(document.createTextNode('\n')));
    return (c.textContent||'').replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim();
  }
  function extract(doc){
    const sels=['#story-content','.story-content','#chapter-content','.chapter-content','#content','.content','article','main'];
    let best=null,bestText='';
    for(const s of sels){
      doc.querySelectorAll(s).forEach(e=>{
        const t=toText(e);
        if(t.length>bestText.length){bestText=t;best=e;}
      });
      if(bestText.length>500)break;
    }
    if(bestText.length<500){
      doc.querySelectorAll('div,section').forEach(e=>{
        if(e.querySelectorAll('a').length>40)return;
        const t=toText(e);
        if(t.length>bestText.length)bestText=t;
      });
    }
    if(!bestText)bestText=toText(doc.body);
    const title=((doc.querySelector('h1')||{}).textContent||doc.title||'chapter').trim().replace(/\s+/g,' ');
    return {title,text:bestText};
  }
  function nextUrl(doc,base){
    const links=[...doc.querySelectorAll('a')];
    const a=links.find(x=>/^\s*(next|下一章|下一頁|下一页)\s*$/i.test(x.textContent))||links.find(x=>/next chapter|下一章/i.test(x.textContent)&&/story/.test(x.getAttribute('href')||''));
    if(!a)return null;
    try{return new URL(a.getAttribute('href'),base).href;}catch(e){return null;}
  }
  const n=parseInt(prompt('下载几章？（1=只这一章，批量填数字）','1')||'1');
  if(!n||n<1)return;
  let url=location.href,out=[],firstTitle='';
  for(let i=0;i<n&&url;i++){
    let doc;
    if(i===0){doc=document;}
    else{
      const r=await fetch(url,{credentials:'include'});
      const html=await r.text();
      doc=new DOMParser().parseFromString(html,'text/html');
    }
    const {title,text}=extract(doc);
    if(!firstTitle)firstTitle=title;
    out.push(title+'\n\n'+text);
    url=nextUrl(doc,url);
    if(i<n-1)await new Promise(r=>setTimeout(r,800));
  }
  const blob=new Blob([out.join('\n\n----------------\n\n')],{type:'text/plain;charset=utf-8'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download=(firstTitle.replace(/[\\/:*?"<>|]/g,'').slice(0,60)||'novel')+'.txt';
  document.body.appendChild(a);a.click();a.remove();
  alert('已下载 '+out.length+' 章，共 '+out.join('').length+' 字');
})();
