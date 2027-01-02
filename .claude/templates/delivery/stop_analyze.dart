// tool/stop_analyze.dart - Stop-hook guard: analyze only when a .dart source file has uncommitted changes.
// Git puts a path with a space or an accent between quotes, hence the optional closing quote.
import 'dart:io';
void main() {
  var changed = true;
  try {
    final s = Process.runSync('git', ['status', '--porcelain', '--untracked-files=all']);
    if (s.exitCode == 0) changed = RegExp(r'\.dart"?(\s|$)', multiLine: true).hasMatch(s.stdout as String);
  } catch (_) { /* no git -> analyze */ }
  if (!changed) return;
  final r = Process.runSync('flutter', ['analyze'], runInShell: true);
  stdout.write(r.stdout); stderr.write(r.stderr); exit(r.exitCode);
}
