import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";
import type { DistillResult } from "@/lib/claude";

const INK = "#160E02";
const INK_MID = "#3D2E10";
const INK_FADED = "#7A6035";
const RED = "#B80019";
const CREAM = "#F4EAC8";

const styles = StyleSheet.create({
  page: {
    paddingTop: 52,
    paddingBottom: 52,
    paddingHorizontal: 60,
    backgroundColor: "#FFFFFF",
    color: INK,
    fontSize: 10,
  },
  // Header
  headerRuleThick: {
    height: 4,
    backgroundColor: INK,
    marginBottom: 3,
  },
  headerRuleThin: {
    height: 1,
    backgroundColor: INK,
    marginBottom: 10,
  },
  headerMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  headerMetaText: {
    fontFamily: "Times-Roman",
    fontSize: 7,
    color: INK_MID,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  headerTitle: {
    textAlign: "center",
    fontSize: 36,
    fontWeight: "bold",
    textTransform: "uppercase",
    letterSpacing: -0.5,
    color: INK,
    marginBottom: 2,
  },
  headerTitleItalic: {
    fontStyle: "italic",
    color: RED,
  },
  headerTagline: {
    textAlign: "center",
    fontFamily: "Times-Roman",
    fontSize: 6,
    fontWeight: "bold",
    letterSpacing: 1.5,
    textTransform: "uppercase",
    color: INK_MID,
    borderTop: `1px solid ${INK_FADED}`,
    borderBottom: `1px solid ${INK_FADED}`,
    paddingVertical: 3,
    marginTop: 5,
    marginBottom: 16,
  },
  // Topic
  kicker: {
    fontFamily: "Times-Roman",
    fontSize: 7,
    fontWeight: "bold",
    textTransform: "uppercase",
    letterSpacing: 1.5,
    color: RED,
    marginBottom: 3,
  },
  headline: {
    fontFamily: "Times-Roman",
    fontSize: 22,
    fontWeight: "bold",
    textTransform: "uppercase",
    letterSpacing: -0.3,
    color: INK,
    lineHeight: 1.05,
    marginBottom: 4,
  },
  metaRow: {
    flexDirection: "row",
    gap: 16,
    marginTop: 3,
  },
  metaText: {
    fontFamily: "Times-Roman",
    fontSize: 7,
    textTransform: "uppercase",
    letterSpacing: 0.7,
    color: INK_FADED,
  },
  // Rules
  ruleDouble: {
    borderTop: `3.5px solid ${INK}`,
    borderBottom: `1px solid ${INK}`,
    paddingTop: 2,
    marginVertical: 10,
  },
  rule: {
    height: 1,
    backgroundColor: INK,
    marginVertical: 8,
  },
  ruleThin: {
    height: 1,
    backgroundColor: INK,
    opacity: 0.4,
    marginVertical: 6,
  },
  // Section label
  sectionLabel: {
    fontFamily: "Times-Roman",
    fontSize: 7,
    fontWeight: "bold",
    textTransform: "uppercase",
    letterSpacing: 1.5,
    color: INK_FADED,
    marginBottom: 5,
  },
  // Body text
  bodyText: {
    fontFamily: "Times-Roman",
    fontSize: 10,
    lineHeight: 1.6,
    color: INK,
  },
  // Positions grid
  positionsGrid: {
    flexDirection: "row",
    marginBottom: 10,
  },
  posCol: {
    flex: 1,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRight: `1px solid ${INK}`,
  },
  posColLast: {
    flex: 1,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  posLabel: {
    fontFamily: "Times-Roman",
    fontSize: 6,
    fontWeight: "bold",
    textTransform: "uppercase",
    letterSpacing: 1.2,
    color: CREAM,
    backgroundColor: INK,
    paddingHorizontal: 5,
    paddingVertical: 2,
    marginBottom: 4,
    alignSelf: "flex-start",
  },
  posLabelAlt: {
    fontFamily: "Times-Roman",
    fontSize: 6,
    fontWeight: "bold",
    textTransform: "uppercase",
    letterSpacing: 1.2,
    color: CREAM,
    backgroundColor: RED,
    paddingHorizontal: 5,
    paddingVertical: 2,
    marginBottom: 4,
    alignSelf: "flex-start",
  },
  posLabelThird: {
    fontFamily: "Times-Roman",
    fontSize: 6,
    fontWeight: "bold",
    textTransform: "uppercase",
    letterSpacing: 1.2,
    color: CREAM,
    backgroundColor: INK_MID,
    paddingHorizontal: 5,
    paddingVertical: 2,
    marginBottom: 4,
    alignSelf: "flex-start",
  },
  posHeadline: {
    fontFamily: "Times-Roman",
    fontSize: 11,
    fontWeight: "bold",
    textTransform: "uppercase",
    lineHeight: 1.2,
    color: INK,
    marginBottom: 3,
  },
  posBody: {
    fontFamily: "Times-Roman",
    fontSize: 9,
    lineHeight: 1.5,
    color: INK,
  },
  // Sources
  sourceItem: {
    flexDirection: "row",
    gap: 6,
    marginBottom: 4,
    alignItems: "flex-start",
  },
  sourceNum: {
    fontFamily: "Times-Roman",
    fontSize: 7,
    fontWeight: "bold",
    color: RED,
    minWidth: 14,
    paddingTop: 1,
  },
  sourceContent: {
    flex: 1,
  },
  sourceTitle: {
    fontFamily: "Times-Roman",
    fontSize: 8,
    fontStyle: "italic",
    color: INK,
    marginBottom: 1,
  },
  sourceUrl: {
    fontFamily: "Times-Roman",
    fontSize: 7,
    color: INK_MID,
  },
  // Footer
  footerRule: {
    height: 1,
    backgroundColor: INK,
    marginTop: 16,
    marginBottom: 5,
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  footerText: {
    fontFamily: "Times-Roman",
    fontSize: 6.5,
    textTransform: "uppercase",
    letterSpacing: 0.7,
    color: INK_FADED,
  },
  pageNum: {
    position: "absolute",
    bottom: 20,
    left: 0,
    right: 0,
    textAlign: "center",
    fontFamily: "Times-Roman",
    fontSize: 7,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    color: INK_FADED,
  },
});

function getLabelStyle(index: number) {
  if (index === 1) return styles.posLabelAlt;
  if (index >= 2) return styles.posLabelThird;
  return styles.posLabel;
}

interface Props {
  result: DistillResult;
  topic: string;
  tone: string;
  generatedAt: string;
}

export function DistillPDFDocument({ result, topic, tone, generatedAt }: Props) {
  const positions = result.positions ?? [];
  const sources = result.sources ?? [];

  // Split positions into pairs for 2-column rows
  const rows: (typeof positions)[] = [];
  for (let i = 0; i < positions.length; i += 2) {
    rows.push(positions.slice(i, i + 2));
  }

  return (
    <Document title={`Distillato — ${topic}`} author="The News Distiller">
      <Page size="A4" style={styles.page}>
        {/* HEADER */}
        <View>
          <View style={styles.headerRuleThick} />
          <View style={styles.headerRuleThin} />
          <View style={styles.headerMeta}>
            <Text style={styles.headerMetaText}>The News Distiller · Edizione Digitale</Text>
            <Text style={styles.headerMetaText}>{generatedAt}</Text>
            <Text style={styles.headerMetaText}>Abbonato Registrato</Text>
          </View>
          <Text style={styles.headerTitle}>The News Distiller</Text>
          <Text style={styles.headerTagline}>
            La verità in tutte le sue contraddizioni — ogni giorno, senza filtri
          </Text>
        </View>

        {/* TOPIC */}
        <View>
          <Text style={styles.kicker}>Distillato — {tone}</Text>
          <Text style={styles.headline}>{topic}</Text>
          <View style={styles.metaRow}>
            <Text style={styles.metaText}>Generato il {generatedAt}</Text>
            <Text style={styles.metaText}>{sources.length} fonti analizzate</Text>
          </View>
        </View>

        <View style={styles.ruleDouble} />

        {/* SINTESI */}
        <View style={{ marginBottom: 10 }}>
          <Text style={styles.sectionLabel}>Sintesi</Text>
          <Text style={styles.bodyText}>{result.summary}</Text>
        </View>

        <View style={styles.rule} />

        {/* POSIZIONI */}
        {rows.length > 0 && (
          <View style={{ marginBottom: 10 }}>
            <Text style={styles.sectionLabel}>Posizioni</Text>
            {rows.map((row, rowIdx) => (
              <View key={rowIdx} style={styles.positionsGrid}>
                {row.map((pos, colIdx) => {
                  const globalIdx = rowIdx * 2 + colIdx;
                  const isLast = colIdx === row.length - 1;
                  return (
                    <View key={colIdx} style={isLast ? styles.posColLast : styles.posCol}>
                      <Text style={getLabelStyle(globalIdx)}>{pos.label}</Text>
                      <Text style={styles.posHeadline}>{pos.headline}</Text>
                      <Text style={styles.posBody}>{pos.body}</Text>
                    </View>
                  );
                })}
              </View>
            ))}
          </View>
        )}

        <View style={styles.ruleThin} />

        {/* FONTI */}
        {sources.length > 0 && (
          <View style={{ marginBottom: 10 }}>
            <Text style={styles.sectionLabel}>Fonti</Text>
            {sources.map((src, i) => (
              <View key={i} style={styles.sourceItem}>
                <Text style={styles.sourceNum}>{i + 1}.</Text>
                <View style={styles.sourceContent}>
                  <Text style={styles.sourceTitle}>{src.title}</Text>
                  <Text style={styles.sourceUrl}>{src.url}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* FOOTER */}
        <View style={styles.footerRule} />
        <View style={styles.footerRow}>
          <Text style={styles.footerText}>© 1974 The News Distiller</Text>
          <Text style={styles.footerText}>Il Distillatore è una macchina — tu sei il giudice</Text>
          <Text style={styles.footerText}>Milano, Italia</Text>
        </View>

        <Text style={styles.pageNum} render={({ pageNumber, totalPages }) =>
          `— ${pageNumber} / ${totalPages} —`
        } fixed />
      </Page>
    </Document>
  );
}
