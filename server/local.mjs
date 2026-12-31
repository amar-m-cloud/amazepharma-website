import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
export function localDB(){
 const db=new DatabaseSync(':memory:');
 db.exec(readFileSync('drizzle/0000_enquiries.sql','utf8'));
 return {prepare(sql){const stmt=db.prepare(sql);return {bind(...args){return {
   run(){return {meta:stmt.run(...args)}}, first(){return stmt.get(...args)},all(){return {results:stmt.all(...args)}}}}}}};
}
