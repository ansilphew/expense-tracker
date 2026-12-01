import React, { useRef, useState } from "react";
import { View, Pressable, StyleSheet } from "react-native";
import { Bike, Plane, House, Sparkles, Plus, Check } from "lucide-react-native";
import Text from "../../components/Typography";
import Sheet from "../../components/Sheet";
import Field from "../../components/Field";
import Button from "../../components/Button";
import DatePicker from "../../components/DatePicker";
import { colors } from "../../constants/theme";
import { localDate, money } from "../../utils/format";
const types = [
  { id: "bike", label: "Bike", Icon: Bike },
  { id: "trip", label: "Trip", Icon: Plane },
  { id: "home", label: "Home", Icon: House },
  { id: "other", label: "Other", Icon: Sparkles },
];
const displayDate = (date) =>
  new Date(date + "T12:00:00").toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
const newKey = () =>
  `goal-${Date.now()}-${Math.random().toString(36).slice(2)}`;
export default function GoalsSection({ data, mutate, busy, error, onChange }) {
  const [modal, setModal] = useState(null);
  const [name, setName] = useState(""),
    [target, setTarget] = useState(""),
    [kind, setKind] = useState("bike");
  const [wishDate, setWishDate] = useState(localDate()),
    [value, setValue] = useState(""),
    [validation, setValidation] = useState("");
  const [success, setSuccess] = useState("");
  const key = useRef(newKey());
  const goals = data.goals || [];
  const selected = goals.find((g) => g._id === modal?.id);
  const remaining = selected
    ? Math.round((selected.target - selected.saved) * 100) / 100
    : 0;
  const maximum = Math.max(0, Math.min(data.balance, remaining));
  function open(mode, id) {
    setValidation("");
    setSuccess("");
    setValue("");
    key.current = newKey();
    if (mode === "create") {
      setName("");
      setTarget("");
      setKind("bike");
      setWishDate(localDate());
    }
    setModal({ mode, id });
  }
  async function save() {
    setValidation("");
    let path,
      body,
      method = "POST";
    if (modal.mode === "create") {
      if (
        !name.trim() ||
        !Number.isFinite(Number(target)) ||
        Number(target) <= 0
      )
        return setValidation("Add a goal name and a positive target amount.");
      if (wishDate < localDate())
        return setValidation("Choose today or a future wish date.");
      path = "/goals";
      body = { title: name.trim(), target: Number(target), wishDate, kind };
    } else if (modal.mode === "remove") {
      path = `/goals/${selected._id}`;
      method = "DELETE";
    } else {
      if (
        !Number.isFinite(Number(value)) ||
        Number(value) <= 0 ||
        Number(value) > maximum
      )
        return setValidation(
          `Enter an amount between ₹0.01 and ${money(maximum)}.`,
        );
      path = `/goals/${selected._id}/contributions`;
      body = { amount: Number(value), date: localDate(), key: key.current };
    }
    if (await mutate(path, body, method)) {
      setSuccess(
        modal.mode === "create"
          ? "Your next wish has a place to grow."
          : modal.mode === "remove"
            ? "Goal removed. Savings returned to your balance."
            : "A little closer. Your savings have been added.",
      );
      setModal(null);
      onChange();
    }
  }
  return (
    <View style={s.section}>
      <View style={s.total}>
        <View style={s.row}>
          <View style={{ flex: 1, gap: 6 }}>
            <Text style={s.muted}>Set aside for your goals</Text>
            <Text style={s.totalAmount}>{money(data.goalSavings)}</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Create savings goal"
            onPress={() => open("create")}
            style={({ pressed }) => [
              s.add,
              { backgroundColor: colors.surface, opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Plus size={20} color={colors.primary} />
          </Pressable>
        </View>
        <Text style={s.muted}>
          Already excluded from your available balance
        </Text>
      </View>
      {!!success && (
        <Text accessibilityRole="alert" style={s.note}>
          {success}
        </Text>
      )}
      {!goals.length ? (
        <View style={s.empty}>
          <View style={s.icon}>
            <Sparkles size={25} color={colors.primary} />
          </View>
          <Text style={s.heading}>Make your next wish happen</Text>
          <Text style={[s.muted, { textAlign: "center" }]}>
            A new bike. A much-needed trip. Set a goal and build it, one small
            saving at a time.
          </Text>
          <Button
            title="Create your first goal"
            onPress={() => open("create")}
          />
        </View>
      ) : (
        <>
          {goals.map((goal) => {
            const Icon =
              types.find((t) => t.id === goal.kind)?.Icon || Sparkles;
            const complete = goal.saved >= goal.target;
            const percent = complete
              ? 100
              : Math.floor((goal.saved / goal.target) * 100);
            const days = Math.ceil(
              (Date.parse(goal.wishDate) - Date.parse(localDate())) / 86400000,
            );
            const left = goal.target - goal.saved;
            return (
              <View key={goal._id} style={s.card}>
                <View style={s.row}>
                  <View style={s.icon}>
                    <Icon size={22} color={colors.primary} />
                  </View>
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text style={s.title}>{goal.title}</Text>
                    <Text style={s.muted}>
                      Wish date · {displayDate(goal.wishDate)}
                    </Text>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`${complete ? "View" : "Add money to"} ${goal.title}`}
                    onPress={() => open("detail", goal._id)}
                    style={({ pressed }) => [
                      s.moneyButton,
                      pressed && { opacity: 0.7 },
                    ]}
                  >
                    {!complete && <Plus size={15} color={colors.surface} />}
                    <Text style={s.moneyButtonText}>
                      {complete ? "View goal" : "Add money"}
                    </Text>
                  </Pressable>
                </View>
                <View style={s.row}>
                  <Text style={s.amount}>
                    {money(goal.saved)}{" "}
                    <Text style={s.muted}>of {money(goal.target)}</Text>
                  </Text>
                  <Text style={s.percent}>{percent}%</Text>
                </View>
                <View
                  accessibilityRole="progressbar"
                  accessibilityValue={{ min: 0, max: 100, now: percent }}
                  style={s.track}
                >
                  <View style={[s.fill, { width: `${percent}%` }]} />
                </View>
                <View style={s.row}>
                  {complete ? (
                    <>
                      <Check size={16} color={colors.primary} />
                      <Text style={s.note}>Goal reached. You made it!</Text>
                    </>
                  ) : (
                    <Text style={[s.muted, { flex: 1 }]}>
                      {days < 0
                        ? "Wish date passed · keep going at your pace"
                        : days === 0
                          ? "Your wish date is today"
                          : `${days} days to go`}{" "}
                      · {money(left)} left
                    </Text>
                  )}
                </View>
              </View>
            );
          })}
        </>
      )}
      {modal && (
        <Sheet
          title={
            modal.mode === "create"
              ? "A new little goal"
              : modal.mode === "remove"
                ? "Remove this goal?"
                : selected?.title || "Your goal"
          }
          busy={busy}
          onClose={() => setModal(null)}
        >
          {modal.mode === "create" ? (
            <>
              <Text style={s.muted}>
                Give your wish a name, an amount, and a date.
              </Text>
              <View style={s.row}>
                {types.map(({ id, label, Icon }) => (
                  <Pressable
                    key={id}
                    accessibilityRole="button"
                    accessibilityState={{ selected: kind === id }}
                    disabled={busy}
                    onPress={() => setKind(id)}
                    style={[s.type, kind === id && s.chosen]}
                  >
                    <Icon size={22} color={colors.primary} />
                    <Text style={s.note}>{label}</Text>
                  </Pressable>
                ))}
              </View>
              <Field
                label="Goal name"
                placeholder="e.g. My dream bike"
                value={name}
                onChangeText={setName}
                maxLength={80}
                editable={!busy}
              />
              <Field
                label="Target amount (₹)"
                placeholder="0.00"
                keyboardType="decimal-pad"
                value={target}
                onChangeText={setTarget}
                editable={!busy}
              />
              <DatePicker
                label="Wish date"
                value={wishDate}
                onChange={setWishDate}
                disabled={busy}
              />
            </>
          ) : (
            selected &&
            (modal.mode === "remove" ? (
              <Text style={s.muted}>
                This removes {selected.title} and its contribution history. All{" "}
                {money(selected.saved)} saved will return to your available
                balance.
              </Text>
            ) : (
              <>
                <View style={s.total}>
                  <Text style={s.muted}>
                    Saved towards {money(selected.target)}
                  </Text>
                  <Text style={s.totalAmount}>{money(selected.saved)}</Text>
                  <Text style={s.muted}>
                    Wish date · {displayDate(selected.wishDate)}
                  </Text>
                </View>
                {remaining > 0 ? (
                  <>
                    <Text style={s.muted}>
                      {money(data.balance)} available · {money(remaining)} left
                      to save
                    </Text>
                    <Field
                      label="Add savings (₹)"
                      placeholder="0.00"
                      keyboardType="decimal-pad"
                      value={value}
                      onChangeText={(v) => {
                        setValue(v);
                        key.current = newKey();
                      }}
                      editable={!busy}
                    />
                    {maximum > 0 && (
                      <Pressable
                        accessibilityRole="button"
                        disabled={busy}
                        onPress={() => {
                          setValue(String(maximum));
                          key.current = newKey();
                        }}
                        style={s.max}
                      >
                        <Text style={s.note}>
                          Add {money(maximum)} · maximum available
                        </Text>
                      </Pressable>
                    )}
                    <Text style={s.muted}>
                      This amount moves from your available balance into this
                      goal. You can return the savings by removing the goal.
                    </Text>
                  </>
                ) : (
                  <Text style={s.note}>
                    100% saved. Your wish is ready when you are.
                  </Text>
                )}
              </>
            ))
          )}
          {!!(validation || error) && (
            <Text accessibilityRole="alert" style={{ color: colors.danger }}>
              {validation || error}
            </Text>
          )}
          {(modal.mode !== "detail" || remaining > 0) && (
            <Button
              title={
                modal.mode === "create"
                  ? "Create goal"
                  : modal.mode === "remove"
                    ? "Remove & return savings"
                    : "Add to goal"
              }
              loading={busy}
              disabled={modal.mode === "detail" && maximum <= 0}
              onPress={save}
            />
          )}
          {modal.mode === "detail" && selected && (
            <>
              {!!selected.contributions.length && (
                <View style={{ gap: 12 }}>
                  <Text style={s.title}>Recent savings</Text>
                  {selected.contributions
                    .slice(-5)
                    .reverse()
                    .map((c) => (
                      <View key={c._id} style={s.row}>
                        <Text style={[s.muted, { flex: 1 }]}>
                          {displayDate(c.date)}
                        </Text>
                        <Text style={s.note}>+{money(c.amount)}</Text>
                      </View>
                    ))}
                </View>
              )}
              <Button
                secondary
                title="Remove goal & return savings"
                disabled={busy}
                onPress={() => setModal({ mode: "remove", id: selected._id })}
              />
            </>
          )}
        </Sheet>
      )}
    </View>
  );
}
const s = StyleSheet.create({
  moneyButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    minHeight: 44,
    paddingHorizontal: 10,
    borderRadius: 14,
    backgroundColor: colors.primary,
  },
  moneyButtonText: { fontSize: 12, fontWeight: "600", color: colors.surface },
  section: { gap: 14 },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  heading: { fontSize: 19, fontWeight: "600", color: colors.ink },
  muted: { fontSize: 12, lineHeight: 19, color: colors.muted },
  add: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.pale,
    alignItems: "center",
    justifyContent: "center",
  },
  empty: {
    padding: 24,
    borderRadius: 22,
    backgroundColor: colors.surface,
    gap: 16,
    alignItems: "center",
  },
  icon: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: colors.pale,
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    padding: 18,
    borderRadius: 22,
    backgroundColor: colors.surface,
    gap: 18,
  },
  title: { fontSize: 16, fontWeight: "600", color: colors.ink },
  total: {
    padding: 20,
    borderRadius: 20,
    backgroundColor: colors.pale,
    gap: 6,
  },
  totalAmount: { fontSize: 28, fontWeight: "600", color: colors.primary },
  amount: { flex: 1, fontSize: 18, fontWeight: "600", color: colors.ink },
  percent: { fontSize: 14, fontWeight: "600", color: colors.primary },
  track: {
    height: 7,
    backgroundColor: colors.pale,
    borderRadius: 8,
    overflow: "hidden",
  },
  fill: { height: "100%", borderRadius: 8, backgroundColor: colors.primary },
  note: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.primary,
    fontWeight: "500",
  },
  type: {
    flex: 1,
    alignItems: "center",
    gap: 8,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
  },
  chosen: { backgroundColor: colors.pale, borderColor: colors.primary },
  max: { paddingVertical: 12 },
});
