import {handleReadings} from '../server/readingsService.js';
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 res.setHeader('Allow','GET, POST');
 const result=await handleReadings(req.method,req.headers['x-capture-token']);
 return res.status(result.code).json(result.body);
}
