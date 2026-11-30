package by.bsuir.clinicslot.report;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

public final class CsvExportUtil {

    private static final byte[] UTF8_BOM = new byte[] {(byte) 0xEF, (byte) 0xBB, (byte) 0xBF};

    private CsvExportUtil() {}

    public static byte[] toCsvBytes(List<String> headers, List<Map<String, Object>> rows) {
        StringBuilder sb = new StringBuilder();
        sb.append(headers.stream().map(CsvExportUtil::escape).collect(Collectors.joining(";")));
        sb.append('\n');
        for (Map<String, Object> row : rows) {
            sb.append(headers.stream()
                    .map(h -> escape(sanitize(row.get(h))))
                    .collect(Collectors.joining(";")));
            sb.append('\n');
        }
        byte[] body = sb.toString().getBytes(StandardCharsets.UTF_8);
        byte[] out = new byte[UTF8_BOM.length + body.length];
        System.arraycopy(UTF8_BOM, 0, out, 0, UTF8_BOM.length);
        System.arraycopy(body, 0, out, UTF8_BOM.length, body.length);
        return out;
    }

    static String sanitize(Object value) {
        if (value == null) {
            return "";
        }
        String s = String.valueOf(value);
        if (s.isEmpty()) {
            return s;
        }
        char c = s.charAt(0);
        if (c == '=' || c == '+' || c == '-' || c == '@') {
            return "'" + s;
        }
        return s;
    }

    static String escape(String value) {
        if (value == null) {
            return "";
        }
        boolean needQuotes = value.contains(";") || value.contains("\"") || value.contains("\n") || value.contains("\r");
        String escaped = value.replace("\"", "\"\"");
        return needQuotes ? "\"" + escaped + "\"" : escaped;
    }
}
