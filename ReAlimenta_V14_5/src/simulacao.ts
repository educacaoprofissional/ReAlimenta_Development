/*! ReAlimenta — identificação de contribuição intelectual
 * Concepção, arquitetura, desenvolvimento tecnológico assistido por IA e orientação acadêmica:
 * Profa. Me. Mônica de Souza Oliveira do Nascimento — 2026.
 * Titularidade patrimonial a confirmar; ver AUTHORS.md e COPYRIGHT.md.
 * Aviso não substitui licenças ou créditos preexistentes.
 */
export type Counts={small:number;medium:number;large:number;no:number}
export type Food={source?:string;rawGrams?:number;readyGrams?:number|null;name:string;grams:number;id?:number;yieldFactor?:number}
export function distribute(n:number):Counts {
 const weights=[70,160,70,50]; const exact=weights.map(w=>n*w/350); const a=exact.map(Math.floor);
 const order=exact.map((v,i)=>({i,f:v-a[i]})).sort((x,y)=>y.f-x.f||x.i-y.i);
 // Ensure rounding never loses a student.
 let remaining=n-a.reduce((s,v)=>s+v,0); for(const x of order){if(remaining<=0)break;a[x.i]++;remaining--;}
 return {small:a[0],medium:a[1],large:a[2],no:a[3]};
}
export function simulate(counts:Counts,foods:Food[],margin:number){
 const total=counts.small+counts.medium+counts.large+counts.no;
 const meals=total-counts.no; const equivalent=.75*counts.small+counts.medium+1.25*counts.large;
 const items=foods.map(f=>({...f,kg:f.grams*equivalent*(1+margin/100)/1000,baseline:f.grams*total/1000}));
 const planned=items.reduce((s,f)=>s+f.kg,0), baseline=items.reduce((s,f)=>s+f.baseline,0);
 return {total,meals,items,planned,baseline,difference:baseline-planned};
}
