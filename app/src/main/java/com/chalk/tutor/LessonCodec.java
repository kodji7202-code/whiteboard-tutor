package com.chalk.tutor;

import org.json.JSONArray;
import org.json.JSONObject;

/** Deliberately small scene language: the model never sends HTML, SVG, script, or URLs. */
final class LessonCodec {
    private LessonCodec() {}
    static JSONObject schema() throws Exception {
        JSONObject diagram = object(new JSONObject().put("kind", new JSONObject().put("type", "string").put("enum", new JSONArray(new String[]{"none", "flow", "cycle", "triangle"})))
            .put("labels", new JSONObject().put("type", "array").put("items", string())));
        JSONObject step = object(new JSONObject().put("title", string()).put("body", string()).put("equation", string()).put("diagram", diagram));
        return object(new JSONObject().put("title", string()).put("language", string()).put("summary", string())
            .put("steps", new JSONObject().put("type", "array").put("items", step))
            .put("quiz", object(new JSONObject().put("question", string()).put("answer", string()))));
    }
    private static JSONObject string() throws Exception { return new JSONObject().put("type", "string"); }
    private static JSONObject object(JSONObject properties) throws Exception {
        return new JSONObject().put("type", "object").put("properties", properties).put("required", properties.names()).put("additionalProperties", false);
    }
    static JSONObject validate(JSONObject lesson) throws Exception {
        field(lesson, "title", 100); field(lesson, "language", 40); field(lesson, "summary", 500);
        JSONArray steps = lesson.getJSONArray("steps");
        if (steps.length() < 1 || steps.length() > 5) throw new IllegalArgumentException("A lesson needs 1–5 steps.");
        for (int i = 0; i < steps.length(); i++) {
            JSONObject step = steps.getJSONObject(i); field(step, "title", 100); field(step, "body", 900); field(step, "equation", 180);
            JSONObject diagram = step.getJSONObject("diagram"); String kind = diagram.getString("kind");
            if (!java.util.List.of("none", "flow", "cycle", "triangle").contains(kind)) throw new IllegalArgumentException("Unknown diagram.");
            JSONArray labels = diagram.getJSONArray("labels");
            if (labels.length() > 4 || (!kind.equals("none") && labels.length() < 2) || (kind.equals("triangle") && labels.length() != 3))
                throw new IllegalArgumentException("Invalid diagram labels.");
            for (int j = 0; j < labels.length(); j++) if (!(labels.get(j) instanceof String) || labels.getString(j).length() > 70) throw new IllegalArgumentException("Diagram label is too long.");
        }
        field(lesson.getJSONObject("quiz"), "question", 300); field(lesson.getJSONObject("quiz"), "answer", 600);
        return lesson;
    }
    private static void field(JSONObject value, String key, int max) throws Exception {
        if (!(value.get(key) instanceof String) || value.getString(key).length() > max) throw new IllegalArgumentException("Invalid " + key + ".");
        if (!key.equals("equation") && value.getString(key).isBlank()) throw new IllegalArgumentException("Empty " + key + ".");
    }
    static JSONObject parseResponse(String raw) throws Exception {
        JSONObject response = new JSONObject(raw);
        if (!"completed".equals(response.optString("status"))) throw new IllegalArgumentException("The lesson was incomplete. Try a shorter question.");
        JSONArray output = response.getJSONArray("output"); StringBuilder text = new StringBuilder();
        for (int i = 0; i < output.length(); i++) {
            JSONObject item = output.getJSONObject(i);
            if (!item.optString("type").equals("message")) continue;
            JSONArray content = item.getJSONArray("content");
            for (int j = 0; j < content.length(); j++) {
                JSONObject chunk = content.getJSONObject(j);
                if (chunk.optString("type").equals("refusal")) throw new IllegalArgumentException("The tutor cannot help with that request. Try a different learning question.");
                if (chunk.optString("type").equals("output_text")) text.append(chunk.getString("text"));
            }
        }
        return validate(new JSONObject(text.toString()));
    }
}
