// Protocolo serial laboratorio:
// PING
// A:XXXXXXXX\n  -> palabra ARINC 429 como 32 bits hexadecimales
// V:nnnnn\n     -> consigna proporcional en milivoltios (5000-12000)

const unsigned long BAUDIO = 9600;

void setup() {
  Serial.begin(BAUDIO);
  pinMode(LED_BUILTIN, OUTPUT);
  Serial.println("ACK:PICO");
}

void loop() {
  if (!Serial.available()) return;

  String instruccion = Serial.readStringUntil('\n');
  instruccion.trim();

  if (instruccion == "PING") {
    Serial.println("ACK:PONG");
    return;
  }

  if (instruccion.startsWith("A:") && instruccion.length() == 10) {
    String hexadecimal = instruccion.substring(2);
    char fin;
    unsigned long palabra = strtoul(hexadecimal.c_str(), &fin, 16);
    if (*fin == '\0') {
      digitalWrite(LED_BUILTIN, HIGH);
      Serial.print("ACK:A:");
      Serial.println(palabra, HEX);
      digitalWrite(LED_BUILTIN, LOW);
      return;
    }
  }

  if (instruccion.startsWith("V:")) {
    String valorTexto = instruccion.substring(2);
    int milivoltios = valorTexto.toInt();
    if (milivoltios >= 5000 && milivoltios <= 12000) {
      Serial.print("ACK:V:");
      Serial.println(milivoltios);
      return;
    }
  }

  Serial.println("ERR:FORMATO");
}
