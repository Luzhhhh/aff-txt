
(async()=>{
  const clean=s=>s.replace(/\n{3,}/g,'\n\n').trim();
  function extract(doc){
    const clone=doc.body.cloneNode(true);
    clone.querySelectorAll('script,style,nav,header,footer,iframe,form,button,.adsbygoogle').forEach(e=>e.remove());
    let best=null,bestLen=0;
    clone.querySelectorAll('div,article,section').forEach(e=>{
      const t=e.innerText||''; const links=e.querySelectorAll('a').length;
      if(t.length>bestLen&&links<30){best=e;bestLen=t.length;}
    });
    const title=(doc.querySelector('h1')?.innerText||doc.title||'chapter').trim();
    return {title,text:clean(best?best.innerText:clone.innerText)};
  }
  function nextUrl(doc){
    const a=[...doc.querySelectorAll('a')].find(x=>/next|下一章|下一頁|下一页/i.test(x.textContent)&&x.href.includes('/story/'));
    return a?a.href:null;
  }
  const n=parseInt(prompt('下载几章？（1=只这一章，批量填数字）','1')||'1');
  if(!n||n<1)return;
  let url=location.href, out=[], firstTitle='';
  for(let i=0;i<n&&url;i++){
    let doc;
    if(i===0){ doc=document; }
    else{
      const r=await fetch(url,{credentials:'include'});
      const html=await r.text();
      doc=new DOMParser().parseFromString(html,'text/html');
    }
    const {title,text}=extract(doc);
    if(!firstTitle)firstTitle=title;
    out.push(title+'\n\n'+text);
    url=nextUrl(doc);
    if(i<n-1)await new Promise(r=>setTimeout(r,800));
  }
  const blob=new Blob([out.join('\n\n----------------\n\n')],{type:'text/plain;charset=utf-8'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download=(firstTitle.replace(/[\\/:*?"<>|]/g,'').slice(0,60)||'novel')+'.txt';
  a.click();
  alert('已下载 '+out.length+' 章');
})();
