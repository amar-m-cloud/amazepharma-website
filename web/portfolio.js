// Trade catalogue transcribed from the company leaflet. The key is a unique
// brand + form, since several brands are sold in more than one form.
const groups = [
  ['Antibiotics', [
    ['Azimez-500','Tablet','Azithromycin','azimez'],
    ['Clavz-625','Tablet','Amoxycillin, clavulanic acid and LB'],
    ['Oflaze-200','Tablet','Ofloxacin'],
    ['Oflaze-OZ','Tablet','Ofloxacin and ornidazole'],
    ['Sufix-200','Tablet','Cefixime with LB'],
    ['Sufix-O','Tablet','Cefixime and ofloxacin']
  ]],
  ['Pain & inflammation', [
    ['Amaycort-6','Tablet','Deflazacort'],
    ['Paramez-650','Tablet','Paracetamol'],
    ['Pmogesic-Plus','Tablet','Aceclofenac and paracetamol'],
    ['Pmogesic+ SP','Tablet','Aceclofenac, paracetamol and serratiopeptidase'],
    ['Pmogesic+ MR','Tablet','Aceclofenac, paracetamol and chlorzoxazone'],
    ['Pmogesic-ET','Tablet','Etoricoxib and thiocolchicoside'],
    ['Pmogesic+ TH','Tablet','Aceclofenac, paracetamol and thiocolchicoside'],
    ['Clomaze','Injection','Diclofenac sodium'],
    ['Clomaze','Gel','Diclofenac, methyl salicylate, menthol and linseed oil']
  ]],
  ['Gastro care', [
    ['Ompra-20','Capsule','Omeprazole'],
    ['Ompra-D','Capsule','Omeprazole and domperidone'],
    ['Pantamaze-40','Tablet','Pantoprazole'],
    ['Pantamaze-D SR','Capsule','Pantoprazole and domperidone SR','dsr'],
    ['Raboze-D SR','Capsule','Rabeprazole and domperidone SR','dsr'],
    ['Raboze-LSR','Capsule','Rabeprazole and levosulpiride SR'],
    ['Relicid','Suspension','Magaldrate and simethicone']
  ]],
  ['Allergy care', [
    ['Amcold','Tablet','Aceclofenac, paracetamol, cetirizine HCl, phenylephrine HCl and caffeine'],
    ['Levomez','Tablet','Levocetirizine'],
    ['Levomez-M','Tablet','Levocetirizine and montelukast']
  ]],
  ['Orthopaedics', [
    ['Colamez-G','Tablet','Type II collagen, glucosamine HCl, calcium citrate, calcium ascorbate and MSM'],
    ['Kalciq','Softgel capsule','Omega-3 fatty acid, calcium citrate malate, calcitriol, vitamin K2-7, methylcobalamin, folic acid and boron']
  ]],
  ['Paediatrics', [
    ['Clavz-DS Forte','Dry syrup','Amoxycillin and clavulanic acid'],
    ['Cet-AX','Syrup','Cetirizine and ambroxol'],
    ['Paramez-DS','Suspension','Paracetamol'],
    ['Enlite','Syrup','Paracetamol, phenylephrine, CPM and menthol'],
    ['Levomez-M','Syrup','Levocetirizine and montelukast'],
    ['Gubrosal','Syrup','Terbutaline, guaiphenesin, ambroxol and menthol'],
    ['Gubrosal-LS','Syrup','Levosalbutamol, ambroxol HCl and guaiphenesin'],
    ['Samdril','Syrup','Dextromethorphan, CPM and phenylephrine']
  ]],
  ['Nutraceuticals', [
    ['Amazer 9G','Softgel capsule','Omega-3 fatty acid, botanical extracts including ginseng and grape seed, vitamins, minerals and antioxidants'],
    ['Vitamez Forte','Tablet','Multivitamins, multiminerals and B complex'],
    ['Vitamez','Syrup','Multivitamins and multiminerals','vitamez'],
    ['Menuro','Tablet','Methylcobalamin, benfotiamine, ALA, inositol, multivitamins, antioxidants, micronutrients and amino acids','menuro'],
    ['B Neuro-L','Syrup','B complex with lysine and zinc','b-neuro-l'],
    ['Amazyme','Syrup','Fungal diastase and pepsin','amazyme'],
    ['Menuro+','Injection','Methylcobalamin, pyridoxine HCl, niacinamide and D-panthenol','menuro'],
    ['Nutramez','Powder','Vanilla-flavoured soya protein powder with DHA, Q10, saffron, vitamins and minerals']
  ]]
];
const products=groups.flatMap(([group,entries])=>entries.map(([name,form,ingredients,image])=>({
  name,form,ingredients,image,group,key:name+' · '+form
}))).sort((a,b)=>a.name.localeCompare(b.name,'en'));
