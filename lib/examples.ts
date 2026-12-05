/** Ready-made snippets for the "Try an example" buttons. Each hides a classic gotcha. */
export const EXAMPLES: { label: string; code: string }[] = [
  {
    label: "JavaScript",
    code: `function sum(arr) {
  let total = 0;
  for (let i = 0; i <= arr.length; i++) {
    total += arr[i];
  }
  return total;
}

console.log(sum([1, 2, 3]));`,
  },
  {
    label: "Python",
    code: `def add_item(item, items=[]):
    items.append(item)
    return items

print(add_item("a"))
print(add_item("b"))`,
  },
  {
    label: "Java",
    code: `public class Main {
    public static void main(String[] args) {
        Integer a = 127, b = 127;
        Integer c = 128, d = 128;
        System.out.println(a == b);
        System.out.println(c == d);
    }
}`,
  },
];
