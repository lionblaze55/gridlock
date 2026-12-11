# Contributing

Thanks for wanting to help. Gridlock is plain JavaScript with no build dependencies, so getting started takes a minute.

```
git clone https://github.com/lionblaze55/gridlock
cd gridlock
python3 tools/dev.py lint      # builds gridlock.html and checks the source
python3 tools/dev.py serve     # open the printed address on your phone, or open gridlock.html directly
```

Before you start, read these two wiki pages:

- [Architecture](wiki/dev/Architecture.md): one HTML file, load order, the main loop.
- [Conventions](wiki/dev/Conventions.md): wrap, don't edit; never declare a function twice; how saves work.

## Making a change

1. For a new feature, `python3 tools/dev.py new myfeature "My feature"` makes a file with a header and adds it to the build.
2. Hook into existing behaviour by wrapping functions. `python3 tools/dev.py who NAME` shows what already wraps a function.
3. Run `python3 tools/dev.py lint` and `python3 tools/dev.py test`.
4. Describe the change from a player's point of view in your pull request.

Bug reports are welcome as GitHub issues. Please include what you were doing, your device and browser (or app version), and a screenshot if something looks wrong.

By contributing you agree that your work is released under the GNU GPL v3, like the rest of the project.
