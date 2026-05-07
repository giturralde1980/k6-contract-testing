# k6 Contract Testing con TypeScript

Proyecto de contract testing de APIs usando [k6](https://k6.io/) y TypeScript. Valida que las respuestas de tus APIs cumplan contratos definidos: tipos de datos, campos requeridos, formatos, rangos, y más.

Los tests de demostración apuntan a [JSONPlaceholder](https://jsonplaceholder.typicode.com) como API pública de ejemplo. Los tests de Salesforce apuntan a una org real vía OAuth2.

## Requisitos

- [Node.js](https://nodejs.org/) >= 18
- [k6](https://k6.io/docs/get-started/installation/) >= 1.7

### Instalar k6 en macOS

```bash
brew install k6
```

## Instalación

```bash
npm install
```

## Estructura del proyecto

```
src/
├── contracts/
│   ├── core/                        # Tipos base compartidos por todos los contratos
│   │   ├── types.ts
│   │   └── soql-response.contract.ts
│   ├── providers/                   # Tú eres el provider: garantizas estos contratos
│   │   └── salesforce/
│   │       ├── account.contract.ts
│   │       ├── contact.contract.ts
│   │       └── case.contract.ts
│   ├── consumers/                   # Tú eres el consumer: defines qué esperas recibir
│   │   └── (vacío — añade aquí contratos de SAP, MuleSoft, etc.)
│   └── examples/                    # Ejemplos con JSONPlaceholder
│       ├── user.contract.ts
│       └── post.contract.ts
│
├── tests/
│   ├── providers/                   # Tests que validan TU API
│   │   └── salesforce/
│   │       ├── sf-accounts.test.ts
│   │       ├── sf-contacts.test.ts
│   │       └── sf-cases.test.ts
│   ├── consumers/                   # Tests que validan APIs de terceros
│   │   └── (vacío — añade aquí tests contra SAP, MuleSoft, etc.)
│   └── examples/                    # Tests de ejemplo con JSONPlaceholder
│       ├── users-api.test.ts
│       └── posts-api.test.ts
│
├── utils/
│   ├── assertions.ts                # Helpers de checks reutilizables
│   ├── contract-validator.ts        # Motor de validación de contratos
│   ├── http.ts                      # Wrapper HTTP genérico
│   ├── summary.ts                   # Generador de JSON para el reporte
│   └── salesforce/
│       ├── auth.ts                  # OAuth2 client_credentials para Salesforce
│       └── http.ts                  # Wrapper HTTP específico de Salesforce
│
├── tools/
│   └── sf-explore.ts                # Script para explorar campos de cualquier SObject
│
└── config/
    ├── environments.ts              # Configuración de entornos (local, staging, prod)
    └── sf-config.ts                 # Variables de entorno de Salesforce

scripts/
├── test-sf.sh                       # Ejecuta todos los tests de SF y genera el reporte
└── generate-report.js               # Combina los JSON de resultados en un HTML único

reports/
├── sf-report.html                   # Reporte HTML combinado (generado automáticamente)
└── data/                            # JSON intermedios por test (generados automáticamente)
```

## Comandos

| Comando | Acción |
|---|---|
| `npm run build` | Compila todos los tests a `dist/` |
| `npm run build:watch` | Compila en modo watch |
| `npm run typecheck` | Verifica tipos TypeScript sin compilar |
| `npm run test:sf` | Build + ejecuta todos los tests de Salesforce + abre el reporte |
| `npm run test:sf:accounts` | Build + ejecuta solo el test de Accounts |
| `npm run test:sf:contacts` | Build + ejecuta solo el test de Contacts |
| `npm run test:sf:cases` | Build + ejecuta solo el test de Cases |
| `npm run explore:sf` | Explora los campos de un SObject en tu org |
| `npm run test:users` | Build + ejecuta tests de ejemplo (JSONPlaceholder) |
| `npm run test:posts` | Build + ejecuta tests de ejemplo (JSONPlaceholder) |

## Qué validamos y qué significa cada dato

### Los checks

Cada check es una aserción concreta sobre la respuesta. Por cada test de Salesforce se verifican tres categorías:

**1. Checks de HTTP** — la comunicación básica con la API funciona:
```
✓ response received        → la API respondió algo (no timeout, no error de red)
✓ status is 200            → el código HTTP es el esperado
✓ response time < 5000ms   → la respuesta llegó dentro del límite de tiempo
```

**2. Checks del wrapper SOQL** — la estructura que Salesforce envuelve en toda query:
```
✓ [SF SOQL Response] contract is valid   → existe totalSize, done y records
✓ [SF SOQL Response] no violations       → todos tienen el tipo correcto
```

**3. Checks del contrato del objeto** — los campos que tu integración necesita existen y son correctos:
```
✓ [SF Account[]] contract is valid   → cada registro de la lista cumple el contrato
✓ [SF Account[]] no violations       → ningún campo viola las reglas definidas
✓ [SF Account] contract is valid     → el objeto individual cumple el contrato
✓ [SF Account] no violations         → ningún campo viola las reglas definidas
```

Cuando un check falla, el log muestra exactamente qué campo rompió el contrato y por qué:
```
level=error msg="Contract violations for SF Case: [
  {
    "field": "[0].Status",
    "expected": "one of New, Working, Escalated, Closed",
    "received": "Old"
  }
]"
```

### Por qué SF Accounts tiene 5 requests y SF Cases/Contacts tienen 4

Cada test hace varias llamadas HTTP para cubrir distintos escenarios:

**SF Accounts (5 requests)**
1. `GET /query?q=SELECT ... FROM Account LIMIT 10` — valida la lista de registros
2. `GET /query?q=SELECT Id FROM Account LIMIT 1` — obtiene un Id real para el siguiente paso
3. `GET /sobjects/Account/{id}?fields=...` — valida un objeto individual por Id
4. `GET /query?q=SELECT Id,Name,Type FROM Account LIMIT 5` — valida el subcontrato summary (solo los campos mínimos que necesita un consumer concreto)

Son 5 porque el paso 3 necesita un Id real, que obtiene con una query previa.

**SF Cases y SF Contacts (4 requests)**
1. `GET /query?q=SELECT ... FROM Case LIMIT 10` — valida la lista de registros
2. `GET /query?q=SELECT Id FROM Case LIMIT 1` — obtiene un Id real
3. `GET /sobjects/Case/{id}?fields=...` — valida un objeto individual por Id

No tienen subcontrato summary, de ahí la diferencia.

### Qué significan Avg y p(95)

Son tiempos de respuesta HTTP calculados sobre **todas las requests del test**, no de una sola llamada.

| Métrica | Qué significa |
|---|---|
| `Avg` | Tiempo medio de todas las requests del test |
| `p(95)` | El 95% de las requests respondieron por debajo de este tiempo |

Por ejemplo, si SF Cases muestra `Avg: 442ms` y `p(95): 584ms`, significa que las 4 llamadas tardaron de media 442ms, y la más lenta del 95% superior no superó los 584ms.

Los tiempos **no indican si el contrato pasó o falló** — eso lo dicen los checks. Los tiempos sirven para detectar degradación de rendimiento: si un día el p(95) sube de 500ms a 4000ms, algo ha cambiado en la API aunque los contratos sigan pasando.

### Qué garantiza este proyecto (y qué no)

| Garantiza | No garantiza |
|---|---|
| Que los campos que necesitas existen en la respuesta | Que la lógica de negocio es correcta |
| Que tienen el tipo correcto (string, number, boolean...) | Que los valores son correctos |
| Que los campos requeridos no son null ni undefined | Que Salesforce no tendrá downtime |
| Que los valores cumplen las reglas del contrato (enum, pattern, min...) | Comportamiento funcional end-to-end |
| Que si algo cambia en la API, lo sabes antes de producción | |

## Configuración de Salesforce

Crea un archivo `.env` en la raíz del proyecto con las credenciales de tu Connected App:

```
SF_LOGIN_URL=https://tuorg.my.salesforce.com
SF_CLIENT_ID=tu_client_id
SF_CLIENT_SECRET=tu_client_secret
SF_API_VERSION=v59.0
SF_GRANT_TYPE=client_credentials
```

El archivo `.env` está en `.gitignore` y nunca se sube al repositorio. Usa `.env.example` como referencia para el equipo.

### Explorar campos de un objeto antes de escribir un contrato

Antes de definir un contrato, usa `sf-explore` para ver exactamente qué devuelve tu org para cualquier SObject:

```bash
SF_OBJECT=Opportunity npm run explore:sf
SF_OBJECT=Lead        npm run explore:sf
SF_OBJECT=Account     npm run explore:sf
```

La salida agrupa los campos por tipo (`string`, `boolean`, `null`, `object`) para que sea fácil trasladarlos al contrato.

## Modelo provider / consumer

Este proyecto soporta los dos roles del contract testing:

**Como provider** — tú eres Salesforce, garantizas tu API a terceros:
- Los contratos van en `src/contracts/providers/`
- Los tests van en `src/tests/providers/`
- Si un admin borra un campo o cambia un picklist, el test falla antes de que se rompa algún consumer

**Como consumer** — tú consumes una API de terceros (SAP, MuleSoft, etc.):
- Los contratos van en `src/contracts/consumers/`
- Los tests van en `src/tests/consumers/`
- Defines solo los campos que tú necesitas, no todos los que devuelve la API
- Si el tercero cambia algo que tú usas, el test falla antes de que se rompa tu integración

```
Provider (Salesforce)          Consumer (tú llamando a SAP)
src/contracts/providers/       src/contracts/consumers/sap/
src/tests/providers/           src/tests/consumers/sap/
"Garantizo que devuelvo esto"  "Espero recibir esto"
```

## Cómo añadir un nuevo objeto de Salesforce

1. Explora los campos reales de tu org:
```bash
SF_OBJECT=Opportunity npm run explore:sf
```

2. Crea el contrato con los campos que necesitas:
```typescript
// src/contracts/providers/salesforce/opportunity.contract.ts
export const opportunityContract: Contract = {
  name: 'SF Opportunity',
  schema: {
    Id:        { type: 'string', required: true },
    Name:      { type: 'string', required: true },
    StageName: { type: 'string', required: true, enum: ['Prospecting', 'Closed Won', 'Closed Lost'] },
    Amount:    { type: 'number', required: false },
    CloseDate: { type: 'string', required: true },
  },
};
```

3. Crea el test siguiendo el patrón de `sf-accounts.test.ts`:
```typescript
// src/tests/providers/salesforce/sf-opportunities.test.ts
```

`npm run test:sf` lo descubrirá e incluirá automáticamente en la siguiente ejecución.

## Cómo funcionan los contratos

Un contrato define la estructura esperada de una respuesta. Solo necesitas incluir los campos que tu integración realmente consume — la API puede devolver más campos y no importa.

### Opciones disponibles por campo

| Opción | Tipos | Descripción |
|---|---|---|
| `type` | todos | `'string'`, `'number'`, `'boolean'`, `'object'`, `'array'`, `'null'` |
| `required` | todos | Si el campo es obligatorio |
| `nullable` | todos | Si el campo puede ser `null` |
| `minimum` | number | Valor mínimo |
| `maximum` | number | Valor máximo |
| `minLength` | string | Longitud mínima |
| `maxLength` | string | Longitud máxima |
| `pattern` | string | RegExp que debe cumplir el valor |
| `enum` | todos | Lista de valores permitidos |
| `properties` | object | Esquema de campos del objeto anidado |
| `items` | array | Esquema de cada elemento del array |

## Reporte HTML

Al ejecutar `npm run test:sf` se genera automáticamente `reports/sf-report.html` con:

- Badge global **ALL PASSED** / **N FAILED**
- Tabla resumen con status, checks, requests y tiempos por contrato
- Sección de detalle solo para los contratos que fallaron, con el check exacto que rompió y el valor recibido

## Uso en CI/CD

```yaml
# Ejemplo para GitHub Actions
- name: Run Salesforce contract tests
  run: |
    npm ci
    npm run test:sf
  env:
    SF_LOGIN_URL: ${{ secrets.SF_LOGIN_URL }}
    SF_CLIENT_ID: ${{ secrets.SF_CLIENT_ID }}
    SF_CLIENT_SECRET: ${{ secrets.SF_CLIENT_SECRET }}
    SF_API_VERSION: v59.0
```

k6 retorna código de salida distinto de 0 si algún threshold falla, lo que hace fallar el pipeline automáticamente.
