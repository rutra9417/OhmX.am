# OHMX Warm Floor Stage 1E Evidence Repair

## Result

- date/time: 2026-06-08T12:42:35.946Z
- overall result: PASS

## Preflight

```text
/home/art/OhmX.am
LISTEN 0      511                             127.0.0.1:5173       0.0.0.0:*    users:(("node",pid=2718068,fd=22))           
LISTEN 0      511                             127.0.0.1:8081       0.0.0.0:*    users:(("node",pid=2750759,fd=22))           
/home/art/OhmX.am/client
/home/art/OhmX.am/server
HTTP/1.1 200 OK
X-Powered-By: Express
Vary: Origin
Access-Control-Allow-Credentials: true
Content-Type: application/json; charset=utf-8
Content-Length: 38
ETag: W/"26-/k6lG5xw1UaMI35MEMMiiLfRc4Y"
Date: Mon, 08 Jun 2026 12:42:36 GMT
Connection: keep-alive
Keep-Alive: timeout=5
```

## AUTO Fenix

```json
{
  "kind": "fenix",
  "inputs": {
    "room": "living_room",
    "totalAreaM2": 12,
    "heatedAreaM2": 9,
    "substrateType": "tile_adhesive",
    "floorCovering": "tile",
    "heatingGoal": "comfort_floor",
    "insulationLevel": "standard",
    "systemPreference": "auto",
    "preferredBrands": [
      "fenix"
    ],
    "wetZone": false
  },
  "brandOptions": [
    {
      "index": 0,
      "text": "Сбросить"
    },
    {
      "index": 2,
      "text": "Профессиональный авто-подбор\nСортировка по совместимости, наличию, цене и мощности без жёсткой привязки к бренду."
    },
    {
      "index": 3,
      "text": "Devi (Danfoss)\nПремиум-качество, отличные термостаты серии Devireg, длительная гарантия, высокая надёжность\nЛучший выбор для тех, кто хочет максимальное качество и удобство управления."
    },
    {
      "index": 4,
      "text": "Fenix\nОтличное соотношение цена/качество, надёжные нагревательные маты и кабели, хорошая репутация\nОптимальный выбор по цене и качеству для большинства жилых помещений."
    },
    {
      "index": 5,
      "text": "HIF\nБюджетный сегмент с достойными характеристиками, хороший выбор для экономичных решений\nПодходит, когда важна экономия при сохранении базового качества."
    },
    {
      "index": 6,
      "text": "Получить инженерный результат"
    }
  ],
  "request": {
    "endpoint": "http://127.0.0.1:8081/api/tools/warm-floor/recommendations",
    "method": "POST",
    "payload": {
      "totalAreaM2": 12,
      "heatedAreaM2": 9,
      "roomPurpose": "living_room",
      "heatingGoal": "comfort_floor",
      "floorCovering": "tile",
      "substrateType": "tile_adhesive",
      "insulationLevel": "standard",
      "systemPreference": "auto",
      "wetZone": false,
      "preferredBrands": [
        "fenix"
      ]
    },
    "count": 1
  },
  "response": {
    "status": 200,
    "contentType": "application/json; charset=utf-8",
    "summary": {
      "topLevel": [
        "variants",
        "accessories",
        "input"
      ],
      "variants": 2,
      "accessories": 2,
      "productTypes": [
        "heating_mat",
        "heating_cable",
        "thermostat",
        "protection"
      ],
      "productBrands": [
        "Fenix (Czech Republic)",
        "Danfoss (Denmark)",
        "Legrand (France)"
      ],
      "hasError": false
    }
  },
  "rendered": {
    "finalTitle": "Расчёт тёплого пола готов",
    "finalReached": true,
    "equipment": true,
    "accessories": true,
    "warnings": true,
    "internalVisible": false,
    "overflow": false,
    "scrollWidth": 1440,
    "innerWidth": 1440,
    "fenixSignal": true,
    "matSignal": true
  },
  "consoleNetwork": {
    "consoleErrors": [],
    "requestFails": [],
    "httpErrors": []
  },
  "screenshotPath": "/home/art/OhmX.am/artifacts/warm-floor-stage-1e/auto-fenix-final.png",
  "result": "PASS"
}
```

## MAT

```json
{
  "kind": "mat",
  "inputs": {
    "room": "living_room",
    "totalAreaM2": 12,
    "heatedAreaM2": 9,
    "substrateType": "tile_adhesive",
    "floorCovering": "tile",
    "heatingGoal": "comfort_floor",
    "insulationLevel": "standard",
    "systemPreference": "mat",
    "preferredBrands": [],
    "wetZone": false
  },
  "brandOptions": [
    {
      "index": 0,
      "text": "Сбросить"
    },
    {
      "index": 2,
      "text": "Профессиональный авто-подбор\nСортировка по совместимости, наличию, цене и мощности без жёсткой привязки к бренду."
    },
    {
      "index": 3,
      "text": "Devi (Danfoss)\nПремиум-качество, отличные термостаты серии Devireg, длительная гарантия, высокая надёжность\nЛучший выбор для тех, кто хочет максимальное качество и удобство управления."
    },
    {
      "index": 4,
      "text": "Fenix\nОтличное соотношение цена/качество, надёжные нагревательные маты и кабели, хорошая репутация\nОптимальный выбор по цене и качеству для большинства жилых помещений."
    },
    {
      "index": 5,
      "text": "HIF\nБюджетный сегмент с достойными характеристиками, хороший выбор для экономичных решений\nПодходит, когда важна экономия при сохранении базового качества."
    },
    {
      "index": 6,
      "text": "Получить инженерный результат"
    }
  ],
  "request": {
    "endpoint": "http://127.0.0.1:8081/api/tools/warm-floor/recommendations",
    "method": "POST",
    "payload": {
      "totalAreaM2": 12,
      "heatedAreaM2": 9,
      "roomPurpose": "living_room",
      "heatingGoal": "comfort_floor",
      "floorCovering": "tile",
      "substrateType": "tile_adhesive",
      "insulationLevel": "standard",
      "systemPreference": "mat",
      "wetZone": false,
      "preferredBrands": []
    },
    "count": 1
  },
  "response": {
    "status": 200,
    "contentType": "application/json; charset=utf-8",
    "summary": {
      "topLevel": [
        "variants",
        "accessories",
        "input"
      ],
      "variants": 2,
      "accessories": 2,
      "productTypes": [
        "heating_mat",
        "heating_cable",
        "thermostat",
        "protection"
      ],
      "productBrands": [
        "Fenix (Czech Republic)",
        "Danfoss (Denmark)",
        "Legrand (France)"
      ],
      "hasError": false
    }
  },
  "rendered": {
    "finalTitle": "Расчёт тёплого пола готов",
    "finalReached": true,
    "equipment": true,
    "accessories": true,
    "warnings": true,
    "internalVisible": false,
    "overflow": false,
    "scrollWidth": 1440,
    "innerWidth": 1440,
    "fenixSignal": true,
    "matSignal": true
  },
  "consoleNetwork": {
    "consoleErrors": [],
    "requestFails": [],
    "httpErrors": []
  },
  "screenshotPath": "/home/art/OhmX.am/artifacts/warm-floor-stage-1e/mat-final.png",
  "result": "PASS"
}
```

## Constraints

- source code changed: no
- settings changed: no
- backend changed: no
- database changed: no
- existing processes stopped: no
- production changed: no
- deploy performed: no
- Linear changed: no
- extra API spend: 0
