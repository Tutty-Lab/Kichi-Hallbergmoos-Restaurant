import { expect, it } from 'vitest';
import { buildDienstplanPdfFor } from '../pdf';
import { STORES, initialScheduleFor } from '../stores';
import { weeksOfMonth } from '../weeks';
it('weekly PDF contains selected week shifts and excludes other weeks',()=>{
 const s=initialScheduleFor(STORES[0]);
 const week=weeksOfMonth(2026,11)[1];
 s.shifts=[
  {id:'in',employeeId:s.employees[0].id,date:week.dates[0],startMinutes:660,endMinutes:900,pauseMinutes:0,paidMinutes:240,shiftType:'CUSTOM',generated:false},
  {id:'out',employeeId:s.employees[0].id,date:'2026-11-30',startMinutes:780,endMinutes:1005,pauseMinutes:0,paidMinutes:225,shiftType:'CUSTOM',generated:false},
 ];
 const doc=buildDienstplanPdfFor([{schedule:s,dates:week.dates,title:'Selected week'}],'byEmployee');
 const pages=(doc.internal as unknown as {pages:string[][]}).pages.flat().join('\n');
 expect(pages).toContain('11:00');
 expect(pages).not.toContain('16:45');
});
