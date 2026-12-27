export default async function lookup(req,res){
 const doi=req.query.q
 if(typeof doi!=='string'||!/^10\.\d{4,9}\/[^\s?#]{1,170}$/i.test(doi))return res.status(400).end()
 try{
 const r=await fetch('https://api.crossref.org/works/'+encodeURIComponent(doi),{redirect:'error',signal:AbortSignal.timeout(8000),headers:{'User-Agent':'CiteTriage/1.0 (https://citetriage-vicky2k7.vercel.app)'}})
 if(!r.ok)return res.status(r.status===404?404:503).end()
 let m=(await r.json()).message
 let notices=[...(m['updated-by']||[]),...(m['update-to']||[])]
 res.json({text:[m.title?.[0]||doi,...notices.slice(0,8).map(n=>(n.type||'Update')+' • '+n.DOI),notices.length?'Check whether this is the article or a notice.':'No linked updates returned. This does not rule out a retraction.'].join('\n'),url:'https://doi.org/'+doi})
 }catch{res.status(503).end()}
}
