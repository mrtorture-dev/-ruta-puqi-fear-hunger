import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { lang, code } = body;

    if (!code || typeof code !== 'string') {
      return NextResponse.json({
        success: false,
        sanityDamage: 20,
        message: "El vacío no es una ofrenda válida. Escribe código o perece."
      });
    }

    // Normalizamos el código borrando espacios de más para facilitar el regex
    const normalized = code.replace(/\s+/g, ' ');

    let success = false;
    let sanityDamage = 0;
    let message = "";

    switch (lang) {
      case 'cpp':
        // Reglas de C++: puntero dinámico, asignación 13 y delete
        const hasNew = code.includes('new int');
        const hasAssign = code.includes('13');
        const hasDelete = code.includes('delete');
        
        if (hasNew && hasAssign && hasDelete) {
          success = true;
          sanityDamage = 0;
          message = "El mecanismo de hierro chirría y cede. Has liberado el alma sin dejar un memory leak. Puedes avanzar.";
        } else if (hasNew && !hasDelete) {
          sanityDamage = 60;
          message = "¡MEMORY LEAK! Has conjurado memoria pero no la has liberado. Los espectros del heap devoran 60 puntos de tu cordura.";
        } else {
          sanityDamage = 30;
          message = "El conjuro es débil. No veo la asignación dinámica 'new int' ni el sacrificio '13'. La mazmorra te castiga.";
        }
        break;

      case 'csharp':
        // Reglas de C#: herencia, virtual y override
        const hasVirtual = normalized.includes('virtual void');
        const hasOverride = normalized.includes('override void');
        const hasInheritance = code.includes(':'); // Forma cruda de detectar herencia en el snippet
        
        if (hasVirtual && hasOverride && hasInheritance) {
          success = true;
          sanityDamage = 0;
          message = "Las estatuas asienten en silencio. Has respetado el sagrado linaje de la herencia orientada a objetos.";
        } else if (hasInheritance && !hasOverride) {
          sanityDamage = 50;
          message = "Intentaste heredar, pero profanaste el altar al olvidar 'override'. Tu linaje es impuro. Pierdes 50 de cordura.";
        } else {
          sanityDamage = 30;
          message = "Tus clases no se comunican. Falta 'virtual' en la base u 'override' en la hija. La oscuridad te envuelve.";
        }
        break;

      case 'python':
        // Reglas de Python: recursividad y caso base
        const hasDef = code.includes('def');
        const hasBaseCase = code.includes('== 0') || code.includes('== 1');
        const hasReturn1 = code.includes('return 1');
        const isRecursive = code.includes('(') && code.includes('-'); // factorial(n-1) aprox

        if (hasDef && hasBaseCase && hasReturn1 && isRecursive) {
          success = true;
          sanityDamage = 0;
          message = "Las serpientes se apartan. Tu recursión tiene un fin claro, no caerás en el abismo eterno (Stack Overflow).";
        } else if (hasDef && isRecursive && !hasBaseCase) {
          sanityDamage = 80;
          message = "¡STACK OVERFLOW! Has creado una recursión infinita sin caso base. El abismo te traga entero perdiendo 80 de cordura.";
        } else {
          sanityDamage = 30;
          message = "El pozo exige una verdadera función recursiva con un caso base válido. No has satisfecho a los dioses de Python.";
        }
        break;

      default:
        success = false;
        sanityDamage = 10;
        message = "Lenguaje desconocido. Los dioses arcanos están confundidos.";
    }

    return NextResponse.json({ success, sanityDamage, message });
    
  } catch (error) {
    return NextResponse.json(
      { success: false, sanityDamage: 10, message: "Un error catastrófico rompió tu conexión con el Inquisidor." },
      { status: 500 }
    );
  }
}
