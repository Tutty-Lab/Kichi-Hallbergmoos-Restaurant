import { expect, it } from 'vitest';
import { draftFrom, draftToEmployee } from '../../components/EmployeesTab';
import { salaryToMinutes } from '../payroll';

it('defaults new employees to monthly salary and converts comma decimals',()=>{
 const draft=draftFrom();
 expect(draft.salaryMode).toBe('pay');
 const result=draftToEmployee({...draft,name:'Test',monthlySalary:'1390',hourlyRate:'13,90'});
 expect(result.targetMinutes).toBe(6000);
 expect(result.weeklyHours).toBeUndefined();
 expect(result.monthlySalary).toBe(1390);
});
it('preserves existing weekly hours until salary mode is chosen',()=>{
 const draft=draftFrom({id:'test',name:'Test',employmentType:'TEILZEIT',targetMinutes:0,weeklyHours:20});
 expect(draft.salaryMode).toBe('hours');
 expect(draftToEmployee(draft).weeklyHours).toBe(20);
 const converted=draftToEmployee({...draft,salaryMode:'pay',monthlySalary:'603',hourlyRate:'13,90'});
 expect(converted.weeklyHours).toBeUndefined();
 expect(converted.targetMinutes).toBe(salaryToMinutes(603,13.9));
});
it('explicit hour mode ignores salary left in the other option',()=>{
 const draft=draftFrom({id:'test',name:'Test',employmentType:'TEILZEIT',targetMinutes:6000,monthlySalary:1390,hourlyRate:13.9});
 expect(draft.salaryMode).toBe('pay');
 const result=draftToEmployee({...draft,salaryMode:'hours',unit:'month',hours:'80'});
 expect(result.targetMinutes).toBe(4800);
 expect(result.monthlySalary).toBeUndefined();
 expect(result.weeklyHours).toBeUndefined();
});

it('does not invent an hourly rate and preserves each employee rate on reopen',()=>{
 expect(draftFrom().hourlyRate).toBe('');
 const base={...draftFrom(),monthlySalary:'1800',salaryMode:'pay' as const};
 for(const rate of ['15','18']){
  const saved={...draftToEmployee({...base,hourlyRate:rate}),id:rate};
  expect(saved.targetMinutes).toBe(salaryToMinutes(1800,Number(rate)));
  expect(draftFrom(saved).hourlyRate).toBe(rate);
 }
});

it('saves 20h and 39h weekly contracts without turning them into monthly hours',()=>{
 for(const hours of ['20','39']){
  const saved={...draftToEmployee({...draftFrom(),salaryMode:'hours',unit:'week',hours}),id:hours};
  expect(saved.weeklyHours).toBe(Number(hours));
  expect(saved.monthlySalary).toBeUndefined();
  expect(draftFrom(saved).unit).toBe('week');
  expect(draftFrom(saved).hours).toBe(hours);
 }
});
