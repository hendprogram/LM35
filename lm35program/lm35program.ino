// lm35.ino
#include <WiFi.h>
#include <HTTPClient.h>

const int LM35_PIN = 34; // ADC pin (GPIO34)
const char* ssid = "HEND";
const char* password = "forgetpassword";
const char* serverName = "http://172.20.10.8:3000/lm35"; // server kamu

unsigned long lastSend = 0;
const unsigned long SEND_INTERVAL = 5000; // ms

void setup() {
  Serial.begin(115200);
  delay(500);
  pinMode(LM35_PIN, INPUT);

  Serial.println("📶 Connecting to WiFi...");
  WiFi.begin(ssid, password);

  int retry = 0;
  while (WiFi.status() != WL_CONNECTED && retry < 20) {
    delay(500);
    Serial.print(".");
    retry++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n✅ WiFi connected");
    Serial.print("IP ESP32: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("\n❌ WiFi failed");
  }
}

// convert ADC reading (0..4095) to temperature in °C
float readLM35C() {
  // baca beberapa kali lalu rata-rata buat stabil
  const int samples = 8;
  long sum = 0;
  for (int i = 0; i < samples; i++) {
    sum += analogRead(LM35_PIN);
    delay(5);
  }
  float avg = sum / (float)samples; // 0..4095

  // ESP32 ADC range 0..4095 maps to 0..Vref (approx 3.3V)
  // voltage = avg * (Vref / 4095)
  const float Vref = 3.3; // ubah kalau kamu measure Vref berbeda
  float voltage = avg * (Vref / 4095.0);

  // LM35: 10 mV / °C => tempC = voltage (V) / 0.01
  float tempC = voltage / 0.01;

  return tempC;
}

void loop() {
  if (millis() - lastSend < SEND_INTERVAL) return;
  lastSend = millis();

  float lm35c = readLM35C();

  Serial.print("LM35 Temp: ");
  Serial.print(lm35c);
  Serial.println(" °C");

  if (WiFi.status() == WL_CONNECTED) {
    WiFiClient client;
    HTTPClient http;

    http.begin(client, serverName);
    http.addHeader("Content-Type", "application/json");

    // Kirim JSON yang berisi field baru "lm35"
    String payload = "{\"lm35\": ";
    payload += String(lm35c, 2);
    payload += "}";

    int httpCode = http.POST(payload);
    if (httpCode > 0) {
      Serial.print("✅ Sent (");
      Serial.print(httpCode);
      Serial.println(")");
    } else {
      Serial.print("❌ Send failed, code ");
      Serial.println(httpCode);
    }
    http.end();
  } else {
    Serial.println("⚠ WiFi disconnected, retrying...");
    WiFi.begin(ssid, password);
  }
}
