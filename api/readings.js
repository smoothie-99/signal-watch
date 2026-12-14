import {fetchReading} from '../server/liveAdapter.js';
export default async function handler(req,res) {
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({error:'method_not_allowed'});}
  const result=await fetchReading();
  return res.status(result.reading?200:503).json(result);
}
