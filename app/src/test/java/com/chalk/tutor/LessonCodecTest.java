package com.chalk.tutor;

import java.io.ByteArrayInputStream;
import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Test;
import static org.junit.Assert.*;

public class LessonCodecTest {
    private JSONObject lesson() throws Exception {
        return new JSONObject("{\"title\":\"Triunghi\",\"language\":\"ro\",\"summary\":\"O lecție\",\"steps\":[{\"title\":\"Pas\",\"body\":\"Explicație\",\"equation\":\"a² + b² = c²\",\"diagram\":{\"kind\":\"triangle\",\"labels\":[\"3\",\"4\",\"5\"]}}],\"quiz\":{\"question\":\"Cât?\",\"answer\":\"5\"}}");
    }
    private String response(String status, JSONObject content) throws Exception {
        return new JSONObject().put("status",status).put("output",new JSONArray().put(new JSONObject().put("type","reasoning")).put(new JSONObject().put("type","message").put("content",new JSONArray().put(content)))).toString();
    }
    @Test public void parsesCompletedResponsesWithReasoningAndUnicode() throws Exception {
        JSONObject result = LessonCodec.parseResponse(response("completed",new JSONObject().put("type","output_text").put("text",lesson().toString())));
        assertEquals("Triunghi",result.getString("title"));
        assertEquals("a² + b² = c²",result.getJSONArray("steps").getJSONObject(0).getString("equation"));
    }
    @Test public void rejectsIncompleteOutputRatherThanShowingPartialLesson() throws Exception {
        assertThrows(IllegalArgumentException.class, () -> LessonCodec.parseResponse(response("incomplete",new JSONObject().put("type","output_text").put("text",lesson().toString()))));
    }
    @Test public void handlesModelRefusal() throws Exception {
        Exception error = assertThrows(IllegalArgumentException.class, () -> LessonCodec.parseResponse(response("completed",new JSONObject().put("type","refusal").put("refusal","No"))));
        assertTrue(error.getMessage().contains("different learning question"));
    }
    @Test public void rejectsExecutableDiagramKinds() throws Exception {
        JSONObject value=lesson(); value.getJSONArray("steps").getJSONObject(0).getJSONObject("diagram").put("kind","svg");
        assertThrows(IllegalArgumentException.class, () -> LessonCodec.validate(value));
    }
    @Test public void requiresThreeTriangleSideLabels() throws Exception {
        JSONObject value=lesson(); value.getJSONArray("steps").getJSONObject(0).getJSONObject("diagram").put("labels",new JSONArray().put("a").put("b"));
        assertThrows(IllegalArgumentException.class, () -> LessonCodec.validate(value));
    }
    @Test public void boundsLessonAndLabelSize() throws Exception {
        JSONObject value=lesson(); value.getJSONArray("steps").getJSONObject(0).put("body","x".repeat(901));
        assertThrows(IllegalArgumentException.class, () -> LessonCodec.validate(value));
    }
    @Test public void rejectsStringCoercionAndEmptySteps() throws Exception {
        JSONObject value=lesson(); value.put("title",123);
        assertThrows(IllegalArgumentException.class, () -> LessonCodec.validate(value));
        JSONObject empty=lesson().put("steps",new JSONArray());
        assertThrows(IllegalArgumentException.class, () -> LessonCodec.validate(empty));
    }
    @Test public void permitsDetailedEightStepLessonsButStillBoundsThem() throws Exception {
        JSONObject value=lesson(); JSONArray steps=value.getJSONArray("steps");
        while (steps.length() < 8) steps.put(new JSONObject(steps.getJSONObject(0).toString()));
        assertEquals(8,LessonCodec.validate(value).getJSONArray("steps").length());
        steps.put(new JSONObject(steps.getJSONObject(0).toString()));
        assertThrows(IllegalArgumentException.class, () -> LessonCodec.validate(value));
    }
    @Test public void schemaIsStrictAndRequiresAllProperties() throws Exception {
        JSONObject schema=LessonCodec.schema(); assertFalse(schema.getBoolean("additionalProperties"));
        assertEquals(schema.getJSONObject("properties").length(), schema.getJSONArray("required").length());
        JSONObject step=schema.getJSONObject("properties").getJSONObject("steps").getJSONObject("items");
        assertFalse(step.getBoolean("additionalProperties"));
    }
    @Test public void capsNetworkResponseBytes() {
        assertThrows(IllegalArgumentException.class, () -> TutorClient.readLimited(new ByteArrayInputStream(new byte[100001])));
    }
}
