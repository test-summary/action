import { expect } from "chai"

import { TestStatus, parseJunit, parseJunitFile } from "../src/test_parser.js"
import { resourcePath } from "./common.js"

const junitResourcePath = `${resourcePath}/resources/junit`

describe("junit", async () => {
    it("parses common", async () => {
        const result = await parseJunitFile(`${junitResourcePath}/01-common.xml`)

        expect(result.counts.passed).to.eql(7)
        expect(result.counts.failed).to.eql(1)
        expect(result.counts.skipped).to.eql(0)

        expect(result.suites.length).to.eql(2)
        expect(result.suites[0].cases.length).to.eql(2)
        expect(result.suites[1].cases.length).to.eql(6)
    })

    it("counts cases in nested PHPUnit suites once, in report order", async () => {
        const result = await parseJunitFile(`${junitResourcePath}/09-nested.xml`)

        expect(result.counts).to.eql({ passed: 2, failed: 1, skipped: 1 })
        expect(result.suites.map(suite => suite.name)).to.eql(["FirstTest", "SecondTest", "Integration"])
        expect(result.suites[0].filename).to.eql("FirstTest.php")
        expect(result.suites[1].cases[0].details).to.eql("expected 1, got 2")
    })

    it("keeps direct cases alongside nested suites without attributes", async () => {
        const result = await parseJunit(`
            <testsuite name="outer">
                <testcase name="direct"/>
                <testsuite><testcase><skipped/></testcase></testsuite>
            </testsuite>
        `)

        expect(result.counts).to.eql({ passed: 1, failed: 0, skipped: 1 })
        expect(result.suites[0].cases[0].name).to.eql("direct")
        expect(result.suites[1].cases[0].status).to.eql(TestStatus.Skip)
    })

    it("parses example", async () => {
        const result = await parseJunitFile(`${junitResourcePath}/02-example.xml`)

        expect(result.counts.passed).to.eql(21)
        expect(result.counts.failed).to.eql(9)
        expect(result.counts.skipped).to.eql(0)

        expect(result.suites.length).to.eql(5)

        expect(result.suites[0].name).to.eql("Validation")
        expect(result.suites[0].timestamp).to.eql('2022-03-07T01:42:21')
        expect(result.suites[0].filename).to.eql('/Users/ethomson/Projects/calculator/test/arithmetic.js')

        expect(result.suites[0].cases.length).to.eql(6)
        expect(result.suites[0].cases[0].status).to.eql(TestStatus.Pass)
        expect(result.suites[0].cases[0].name).to.eql("Arithmetic Validation rejects missing operation")
        expect(result.suites[0].cases[0].duration).to.eql("0.021")
        expect(result.suites[0].cases[0].description).to.eql("rejects missing operation")

        // ...

        expect(result.suites[0].cases[5].name).to.eql("Arithmetic Validation rejects operands with invalid decimals")
        expect(result.suites[0].cases[5].duration).to.eql("0.002")
        expect(result.suites[0].cases[5].description).to.eql("rejects operands with invalid decimals")

        expect(result.suites[1].name).to.eql("Addition")
        expect(result.suites[1].timestamp).to.eql('2022-03-07T01:42:21')
        expect(result.suites[1].filename).to.eql('/Users/ethomson/Projects/calculator/test/arithmetic.js')

        expect(result.suites[2].name).to.eql("Subtraction")
        expect(result.suites[2].timestamp).to.eql('2022-03-07T01:42:21')
        expect(result.suites[2].filename).to.eql('/Users/ethomson/Projects/calculator/test/arithmetic.js')

        expect(result.suites[3].name).to.eql("Multiplication")
        expect(result.suites[3].timestamp).to.eql('2022-03-07T01:42:21')
        expect(result.suites[3].filename).to.eql('/Users/ethomson/Projects/calculator/test/arithmetic.js')

        expect(result.suites[4].name).to.eql("Division")
        expect(result.suites[4].timestamp).to.eql('2022-03-07T01:42:41')
        expect(result.suites[4].filename).to.eql('/Users/ethomson/Projects/calculator/test/arithmetic.js')

        expect(result.suites[4].cases.length).to.eql(7)
        expect(result.suites[4].cases[0].status).to.eql(TestStatus.Fail)
        expect(result.suites[4].cases[0].name).to.eql("Arithmetic Division divides a positive integer by an integer factor ")
        expect(result.suites[4].cases[0].duration).to.eql("10")
        expect(result.suites[4].cases[0].description).to.eql("divides a positive integer by an integer factor ")
        expect(result.suites[4].cases[0].details!.substring(0, 35)).to.eql("Error: Timeout of 10000ms exceeded.")
    })

    it("parses junit", async () => {
        const result = await parseJunitFile(`${junitResourcePath}/03-junit.xml`)

        expect(result.counts.passed).to.eql(4)
        expect(result.counts.failed).to.eql(4)
        expect(result.counts.skipped).to.eql(2)

        expect(result.suites.length).to.eql(1)

        expect(result.suites[0].cases[0].name).to.eql("passesTestOne")
        expect(result.suites[0].cases[1].name).to.eql("passesTestTwo")
        expect(result.suites[0].cases[2].name).to.eql("passesTestThree")
        expect(result.suites[0].cases[3].name).to.eql("passesTestFour")

        const case_with_message = result.suites[0].cases[4]

        expect(case_with_message.name).to.eql("failsTestFive")
        expect(case_with_message.message).to.be.a("string")
        expect(case_with_message.details).to.be.a("string")

        const message = "expected:<42> but was:<43>"

        expect(case_with_message.message).to.eql(message)

        const details = `junit.framework.AssertionFailedError: expected:<42> but was:<43>
\tat test.failsTestFive(Unknown Source)
\tat java.base/jdk.internal.reflect.NativeMethodAccessorImpl.invoke0(Native Method)
\tat java.base/jdk.internal.reflect.NativeMethodAccessorImpl.invoke(NativeMethodAccessorImpl.java:77)
\tat java.base/jdk.internal.reflect.DelegatingMethodAccessorImpl.invoke(DelegatingMethodAccessorImpl.java:43)
\tat java.base/jdk.internal.reflect.NativeMethodAccessorImpl.invoke0(Native Method)
\tat java.base/jdk.internal.reflect.NativeMethodAccessorImpl.invoke(NativeMethodAccessorImpl.java:77)
\tat java.base/jdk.internal.reflect.DelegatingMethodAccessorImpl.invoke(DelegatingMethodAccessorImpl.java:43)
`

        expect(case_with_message.details).to.eql(details)

        expect(result.suites[0].cases[5].name).to.eql("failsTestSix")
        expect(result.suites[0].cases[6].name).to.eql("failsTestSeven")
        expect(result.suites[0].cases[7].name).to.eql("failsTestEight")
        expect(result.suites[0].cases[8].name).to.eql("skipsTestNine")
        expect(result.suites[0].cases[9].name).to.eql("skipsTestTen")
    })

    it("parses bazel", async() => {
        // Not a perfect example of Bazel JUnit output - it typically does one file
        // per test target, and aggregates all the test cases from the test tooling
        // into one Junit testsuite / testcase. This does depend on the actual
        // test platform; my experience is mostly with py_test() targets.
        const result = await parseJunitFile(`${junitResourcePath}/04-bazel-junit.xml`)

        expect(result.counts.passed).to.eql(1)
        expect(result.counts.failed).to.eql(1)
        expect(result.counts.skipped).to.eql(0)

        expect(result.suites.length).to.eql(2)

        expect(result.suites[0].cases[0].name).to.eql("dummy/path/to/project/and/failing_test_target")
        expect(result.suites[0].cases[0].status).to.eql(TestStatus.Fail)
        expect(result.suites[1].cases[0].name).to.eql("dummy/path/to/project/and/passing_test_target")
        expect(result.suites[1].cases[0].status).to.eql(TestStatus.Pass)
    })

    it("parses empty testsuites", async () => {
        const result = await parseJunitFile(`${junitResourcePath}/05-empty.xml`)

        expect(result.counts.passed).to.eql(0)
        expect(result.counts.failed).to.eql(0)
        expect(result.counts.skipped).to.eql(0)
        expect(result.suites.length).to.eql(0)
    })

    it("parses empty testsuite", async () => {
        const result = await parseJunitFile(`${junitResourcePath}/06-empty.xml`)

        expect(result.counts.passed).to.eql(0)
        expect(result.counts.failed).to.eql(0)
        expect(result.counts.skipped).to.eql(0)
        expect(result.suites.length).to.eql(0)
    })

    it("parses testsuite with no failure message", async () => {
        await parseJunitFile(`${junitResourcePath}/07-no-failure-message.xml`)
    })

    it("parses attributeless failure tags", async () => {
        // https://github.com/jest-community/jest-junit generates failure tags
        // that have no attributes, only inner text.
        // Example: <failure>Failed!</failure>
        const result = await parseJunitFile(`${junitResourcePath}/08-failure-noattr-only-innertext.xml`)
        expect(result.suites[0].cases[0].details).to.eql("Failed!")
    })
})
