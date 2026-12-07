package com.chalk.tutor;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.URL;
import java.security.cert.Certificate;
import javax.net.ssl.HttpsURLConnection;
import org.json.JSONObject;
import org.junit.Test;
import static org.junit.Assert.*;

public class TutorClientTest {
    static class FakeConnection extends HttpsURLConnection {
        final ByteArrayOutputStream sent = new ByteArrayOutputStream();
        int status = 401, attempts;
        boolean disconnected;
        FakeConnection() throws Exception { super(new URL("https://example.invalid")); }
        @Override public OutputStream getOutputStream() { attempts++; return sent; }
        @Override public int getResponseCode() { return status; }
        @Override public InputStream getInputStream() { return new ByteArrayInputStream("{}".getBytes(java.nio.charset.StandardCharsets.UTF_8)); }
        @Override public void disconnect() { disconnected = true; }
        @Override public boolean usingProxy() { return false; }
        @Override public void connect() { }
        @Override public String getCipherSuite() { return "TEST"; }
        @Override public Certificate[] getLocalCertificates() { return null; }
        @Override public Certificate[] getServerCertificates() { return new Certificate[0]; }
    }
    @Test public void requestUsesBudgetAndPrivacySettingsAndOneAttempt() throws Exception {
        FakeConnection connection = new FakeConnection();
        TutorClient client = new TutorClient(() -> connection);
        assertThrows(IllegalArgumentException.class, () -> client.lesson("test-only-not-a-key","Explain a triangle","ro","Previous text"));
        JSONObject body = new JSONObject(connection.sent.toString(java.nio.charset.StandardCharsets.UTF_8));
        assertEquals("gpt-6-luna", body.getString("model"));
        assertEquals(4200, body.getInt("max_output_tokens"));
        assertFalse(body.getBoolean("store"));
        assertEquals("none",body.getJSONObject("reasoning").getString("effort"));
        assertTrue(body.getJSONObject("text").getJSONObject("format").getBoolean("strict"));
        assertTrue(body.getString("instructions").contains("ro"));
        assertEquals(1,connection.attempts);
        assertTrue(connection.disconnected);
        assertEquals(20000,connection.getConnectTimeout());
        assertEquals(60000,connection.getReadTimeout());
    }
    @Test public void reportsQuotaFailureWithoutRetry() throws Exception {
        FakeConnection connection = new FakeConnection(); connection.status=429;
        Exception error=assertThrows(IllegalArgumentException.class, () -> new TutorClient(() -> connection).lesson("test","Question","en",""));
        assertTrue(error.getMessage().contains("quota")); assertEquals(1,connection.attempts); assertTrue(connection.disconnected);
    }
    @Test public void serverErrorDoesNotExposeResponseOrSecret() throws Exception {
        FakeConnection connection=new FakeConnection(); connection.status=500;
        Exception error=assertThrows(IllegalArgumentException.class, () -> new TutorClient(() -> connection).lesson("secret-test-value","Question","en",""));
        assertTrue(error.getMessage().contains("HTTP 500")); assertFalse(error.getMessage().contains("secret-test-value"));
        assertEquals(1,connection.attempts); assertTrue(connection.disconnected);
    }
    @Test public void rejectsOversizeInputBeforeNetwork() {
        final int[] attempts={0};
        TutorClient client=new TutorClient(() -> { attempts[0]++; return null; });
        assertThrows(IllegalArgumentException.class, () -> client.lesson("test","x".repeat(1201),"en",""));
        assertThrows(IllegalArgumentException.class, () -> client.lesson("test","   ","en",""));
        assertEquals(0,attempts[0]);
    }
}
